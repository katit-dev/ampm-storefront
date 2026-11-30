import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LOCAL_FLASH_DURATION, readLocalFlashSaleStart, saveLocalFlashSaleStart, withLocalFlashSale } from "../src/data/local-flash-sale.ts";
import { getNextFlashPriceChange, getFlashSaleCampaign, getFlashSaleLink, isFlashSaleVisible } from "../src/utils/flash-sale.ts";

const asModule = source => "data:text/javascript;base64," + Buffer.from(source).toString("base64");
const packages = Object.fromEntries(["react", "react/jsx-runtime", "jotai", "react-router-dom", "react-icons/fi", "@tanstack/react-query"].map(name => [name, import.meta.resolve(name)]));
const flashUrl = import.meta.resolve("../src/utils/flash-sale.ts");
const demoUrl = import.meta.resolve("../src/data/local-flash-sale.ts");
async function load(file, aliases = {}, env = {}) {
  let code = ts.transpileModule((await readFile(new URL("../" + file, import.meta.url), "utf8")).replaceAll("import.meta.env", JSON.stringify(env)), {
    fileName:file, compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX},
  }).outputText.replace(/^import ["'][^"']+\.css["'];?\s*$/gm,"");
  for (const [name,url] of Object.entries({...packages,...aliases})) code=code.replaceAll(JSON.stringify(name),JSON.stringify(url)).replaceAll("'" + name + "'",JSON.stringify(url));
  return asModule(code);
}
const fixture = asModule('export const getAmpmTone = () => "#f0edfb";');
const serviceUrl = await load("src/apis/product.service.ts", {"@/data/ampm-catalog":fixture,"@/utils/flash-sale":flashUrl});
const {catalogProducts,filterProducts} = await import(serviceUrl);
const start=Date.parse("2026-11-27T10:00:00+07:00"),end=start+300000;
const product = index => ({id:"p"+index,code:"p"+index,slug:"p"+index,name:"AMPM "+index,imageUrl:"test.png",categoryId:index%2 ? "serum":"cream",variants:[{id:"v"+index,sku:"",name:"30 ml",listPrice:100000,sellingPrice:100000}]});
const base = {announcement:null,header:null,menu:[],newsletter:null,products:Array.from({length:9},(_,i)=>product(i)),productTypes:[{id:"serum",code:"serum",name:"Serum"},{id:"cream",code:"cream",name:"Cream"}]};
const campaign = (id,indices,startsAt=start,endsAt=end) => ({id,title:id,isActive:true,startsAt:new Date(startsAt).toISOString(),endsAt:new Date(endsAt).toISOString(),products:indices.map(i=>({...base.products[i],variants:[{...base.products[i].variants[0],flashPrice:80000,flashStartsAt:new Date(startsAt).toISOString(),flashEndsAt:new Date(endsAt).toISOString()}]}))});
const sales = {...base,flashSales:[campaign("a",[0,1,2,3,4,5,6,7]),campaign("b",[8])]};
function freeze(value) {if(value&&typeof value==="object"){Object.freeze(value);Object.values(value).forEach(freeze);}return value;}
test("scheduled CMS offers reach catalog exactly at start and revert at end without another fetch",()=>{
 const content=freeze(structuredClone(sales));
 assert.equal(catalogProducts(content,start-1)[0].price,100000);
 assert.equal(catalogProducts(content,start)[0].price,80000);
 assert.equal(catalogProducts(content,end-1)[0].isFlashSale,true);
 assert.equal(catalogProducts(content,end)[0].price,100000);
 assert.equal(catalogProducts(content,end)[0].isFlashSale,false);
 assert.equal(content.products[0].variants[0].flashPrice,undefined);
});
test("next boundary includes upcoming campaigns even without flash fields on catalog variants",()=>{
 assert.equal(getNextFlashPriceChange(sales,start-1),start);
 assert.equal(getNextFlashPriceChange(sales,start),end);
 assert.equal(getNextFlashPriceChange(sales,end),undefined);
 assert.equal(getNextFlashPriceChange({...base,flashSales:[campaign("next",[0],end,end+5000)]},end),end+5000);
});
test("campaign filters include all eight products and remain separate from other campaigns",()=>{
 assert.equal(filterProducts(sales,{flashSaleId:"a"},start).length,8);
 assert.deepEqual(filterProducts(sales,{flashSaleId:"b"},start).map(p=>p.id),["p8"]);
 assert.equal(filterProducts(sales,{flashSaleOnly:true},start).length,9);
 assert.equal(filterProducts(sales,{flashSaleId:"a",category:"serum",search:"AMPM"},start).length,4);
 assert.deepEqual(filterProducts(sales,{flashSaleId:"missing"},start),[]);
 assert.deepEqual(filterProducts(sales,{flashSaleId:"a"},end),[]);
});
test("expired showAfterEnd campaigns can remain visible but cannot retain a campaign offer filter",()=>{
 const content={...base,flashSales:[{...campaign("ended",[0]),showAfterEnd:true}]};
 assert.equal(isFlashSaleVisible(content.flashSales[0],end),true);
 assert.equal(getFlashSaleCampaign(content,"ended",end),undefined);
 assert.deepEqual(filterProducts(content,{flashSaleId:"ended"},end),[]);
});
test("CTA uses the campaign URL and preserves explicitly configured CMS links",()=>{
 assert.equal(getFlashSaleLink(campaign("a b",[0])),"/cua-hang?flashSale=a+b");
 assert.equal(getFlashSaleLink({...campaign("a",[0]),buttonLinkUrl:" /khuyen-mai "}),"/khuyen-mai");
});
test("demo clones eight products with isolated regular/discount prices and never edits unpriced catalog",()=>{
 const original=freeze({...structuredClone(base),products:base.products.map(p=>({...p,variants:[{...p.variants[0],listPrice:null,sellingPrice:null}]}))});
 const demo=withLocalFlashSale(original,start);
 assert.equal(demo.flashSales[0].products.length,8);
 assert.equal(demo.flashSales[0].id,"ampm-local-flash-sale-"+start);
 assert.equal(Date.parse(demo.flashSales[0].endsAt)-start,LOCAL_FLASH_DURATION);
 assert.equal(catalogProducts(demo,start)[0].price,160000);
 assert.equal(catalogProducts(demo,end)[0].price,200000);
 assert.equal(catalogProducts(demo,end)[0].isDemo,true);
 assert.equal(catalogProducts(original,start)[0].priceAvailable,false);
 assert.equal(catalogProducts(demo,start)[8].priceAvailable,false);
 assert.deepEqual(withLocalFlashSale(original,start),demo);
});
test("demo session survives refresh and expiry, rejects future/malformed starts, isolates AMPM key",()=>{
 const values=new Map(),session={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
 assert.equal(readLocalFlashSaleStart(start,session),null);
 saveLocalFlashSaleStart(start,session);
 assert.equal(readLocalFlashSaleStart(start+20000,session),start);
 assert.equal(readLocalFlashSaleStart(end+1,session),start);
 assert.deepEqual([...values.keys()],["ampm:local-flash-sale:start"]);
 assert.equal(readLocalFlashSaleStart(start-1,session),null);
 values.set("ampm:local-flash-sale:start","bad");
 assert.equal(readLocalFlashSaleStart(start,session),null);
 const blocked={getItem(){throw Error("Blocked");},setItem(){throw Error("Blocked");}};
 assert.equal(readLocalFlashSaleStart(start,blocked),null);
 assert.doesNotThrow(()=>saveLocalFlashSaleStart(start,blocked));
});
test("Flash Sale section renders every product and links to its specific campaign",async()=>{
 const stub=asModule('import { createElement } from '+JSON.stringify(packages.react)+'; export default function Card({product}) { return createElement("article",{"data-product":product.id},product.name); }');
 const countdown=await load("src/components/FlashSaleCountdown.tsx");
 const link=await load("src/components/CmsLink.tsx");
 const sections=await import(await load("src/components/CmsSections.tsx",{
   "@/utils/flash-sale":flashUrl,"@/apis/product.service":serviceUrl,"./CmsLink":link,"./FlashSaleCountdown":countdown,
   "./ProductCard":stub,"./SkinNeedCard":stub,"@/hooks/data/useCmsContent":asModule('export const subscribeNewsletter = () => {}; export const cmsEnabled = false; export const useCmsContent = () => ({});'),
   "@/config/vercel-banner-layouts":asModule("export const vercelBannerLayouts = {};"),
 }));
 const sale=campaign("eight",[0,1,2,3,4,5,6,7],Date.now()-1000,Date.now()+60000);
 const html=renderToStaticMarkup(createElement(MemoryRouter,null,createElement(sections.CmsFlashSales,{items:[sale]})));
 assert.equal((html.match(/data-product=/g)||[]).length,8);
 assert.match(html,/\/cua-hang\?flashSale=eight/);
 assert.match(html,/aria-label="Sản phẩm Flash Sale"/);
});
test("demo capability is gated by development, explicit opt-in, empty API and no CMS preview",async()=>{
 for(const [dev,flag,api,preview,enabled] of [[true,"1","",false,true],[false,"1","",false,false],[true,"0","",false,false],[true,"1","/cms-api",false,false],[true,"1","",true,false]]){
  const env={DEV:dev,VITE_LOCAL_FLASH_SALE:flag,VITE_CMS_API_URL:api,VITE_CMS_SITE_CODE:"ampm"};
  const local=asModule('export const ampmContent = '+JSON.stringify(base)+'; export const previewEnabled = '+preview+'; export const usePreviewSnapshot = () => null;');
  const cms=await import(await load("src/hooks/data/useCmsContent.ts",{"@/data/ampm-catalog":local,"./cmsPreview":local,"@/data/local-flash-sale":demoUrl,"@/utils/flash-sale":flashUrl},env));
  assert.equal(Boolean(cms.localFlashSaleEnabled),enabled);
  const client=new QueryClient(); let callback;
  function Probe(){callback=cms.useRestartLocalFlashSale();return null;}
  renderToStaticMarkup(createElement(QueryClientProvider,{client},createElement(Probe)));
  assert.equal(typeof callback==="function",enabled);
  client.clear();
 }
});
