import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createStore } from "jotai";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
const url = code => "data:text/javascript;base64," + Buffer.from(code).toString("base64");
let counter=0;
async function sourceUrl(file,aliases={},env={}) {
  let code=ts.transpileModule((await readFile(new URL("../"+file,import.meta.url),"utf8")).replaceAll("import.meta.env",JSON.stringify(env)),{fileName:file,compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText.replace(/^import ["\'][^"\']+\.css["\'];?\s*$/gm,"");
  for(const [key,value] of Object.entries({jotai:import.meta.resolve("jotai"),"@tanstack/react-query":import.meta.resolve("@tanstack/react-query"),react:import.meta.resolve("react"),"react/jsx-runtime":import.meta.resolve("react/jsx-runtime"),"react-router-dom":import.meta.resolve("react-router-dom"),"react-icons/fi":import.meta.resolve("react-icons/fi"),...aliases}))code=code.replaceAll(JSON.stringify(key),JSON.stringify(value));
  return url(code+"\n// instance "+counter++);
}
const source = async (...args) => import(await sourceUrl(...args));
const empty={messages:[],aiEnabled:false,status:"unanswered",welcomeMessage:"Xin chào"};
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return{promise,resolve,reject};};
const tick=()=>new Promise(r=>setImmediate(r));
async function storeHarness(t,respond) {
  const key="__ampmChatTest"+counter++;
  const calls=[];
  globalThis[key]=async(...args)=>{calls.push(args);return respond(...args);};
  t.after(()=>delete globalThis[key]);
  const service=url('export const chatConfigured=true;export const chatSessionKey="cms-chat:ampm:session";export const chatRequest=(...args)=>globalThis['+JSON.stringify(key)+'](...args);');
  const identityUrl=url(ts.transpileModule(await readFile(new URL("../src/utils/chat-identity.ts",import.meta.url),"utf8"),{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText);
  const mod=await source("src/stores/chatStore.ts",{"@/apis/chat.service":service,"@/utils/chat-identity":identityUrl});
  const previous=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  const values=new Map();
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)}});
  t.after(()=>previous?Object.defineProperty(globalThis,"localStorage",previous):delete globalThis.localStorage);
  return {mod,calls,values,store:createStore()};
}
test("session is restored with AMPM-specific storage and new conversation rotates it",async t=>{
  const h=await storeHarness(t,async()=>empty),m=h.mod;
  await h.store.set(m.loadChatAtom,true);
  const token=h.calls[0][0];assert.match(token,/^[a-f0-9]{64}$/);
  assert.equal(h.values.get("cms-chat:ampm:session"),token);
  const refreshed=createStore();await refreshed.set(m.loadChatAtom,true);assert.equal(h.calls[1][0],token);
  h.store.set(m.newChatAtom);await tick();assert.notEqual(h.calls[2][0],token);
  assert.deepEqual(h.store.get(m.chatThreadAtom),empty);
});
test("pending send is not duplicated and failed retry retains the request ID",async t=>{
  const first=deferred();let sent=0;
  const h=await storeHarness(t,async(_token,body)=>!body?empty:++sent===1?first.promise:({...empty,messages:[{id:"1",text:body.text}]})),m=h.mod;
  h.store.set(m.chatDraftAtom,"Xin chào");
  const sending=h.store.set(m.sendChatAtom,"Xin chào");
  await h.store.set(m.sendChatAtom,"Xin chào");assert.equal(h.calls.filter(c=>c[1]).length,1);
  first.reject(new TypeError("Offline"));await sending;await tick();
  assert.equal(h.store.get(m.chatDraftAtom),"Xin chào");assert.equal(h.store.get(m.chatCanRetryAtom),true);
  const id=h.calls.find(c=>c[1])[1].requestId;
  await h.store.set(m.retryChatAtom);await tick();
  assert.equal(h.calls.filter(c=>c[1])[1][1].requestId,id);assert.equal(h.store.get(m.chatCanRetryAtom),false);
});
test("handoff retries preserve intent and HTTP LAN UUID fallback is valid",async t=>{
  let attempts=0;const h=await storeHarness(t,async(_token,body)=>{if(!body)return empty;if(++attempts===1)throw new Error("Retry");return empty;}),m=h.mod;
  await h.store.set(m.sendChatAtom,"Gặp nhân viên",true);await tick();await h.store.set(m.retryChatAtom);
  const sends=h.calls.filter(c=>c[1]);assert.equal(sends[0][1].handoff,true);assert.deepEqual(sends[0][1],sends[1][1]);
  const prior=Object.getOwnPropertyDescriptor(globalThis,"crypto");
  const crypto=globalThis.crypto;
  Object.defineProperty(globalThis,"crypto",{configurable:true,value:{getRandomValues:crypto.getRandomValues.bind(crypto)}});
  t.after(()=>Object.defineProperty(globalThis,"crypto",prior));
  const id=await source("src/utils/chat-identity.ts");
  assert.match(id.makeChatRequestId(),/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
});
test("old load cannot overwrite a new conversation",async t=>{
  const old=deferred();let n=0;
  const h=await storeHarness(t,()=>++n===1?old.promise:{...empty,welcomeMessage:"New"}),m=h.mod;
  const pending=h.store.set(m.loadChatAtom,true);h.store.set(m.newChatAtom);await tick();
  old.resolve({...empty,welcomeMessage:"Old"});await pending;
  assert.equal(h.store.get(m.chatThreadAtom).welcomeMessage,"New");assert.equal(h.store.get(m.chatLoadingAtom),false);
});
test("identity errors are caught even when crypto is unavailable",async t=>{
  const h=await storeHarness(t,async()=>empty),m=h.mod;
  const prior=Object.getOwnPropertyDescriptor(globalThis,"crypto");
  Object.defineProperty(globalThis,"crypto",{configurable:true,value:undefined});
  t.after(()=>Object.defineProperty(globalThis,"crypto",prior));
  await h.store.set(m.sendChatAtom,"Xin chào");
  assert.equal(h.store.get(m.chatPendingAtom),false);assert.ok(h.store.get(m.chatErrorAtom));
  assert.equal(h.calls.length,0);
});
test("chat API uses session bearer and persistent messages endpoint, with no client history",async t=>{
  const preview=url("export const previewEnabled=false;");
  const service=await source("src/apis/chat.service.ts",{"@/hooks/data/cmsPreview":preview},{VITE_CMS_API_URL:"https://cms.example.test/",VITE_CMS_SITE_CODE:"ampm"});
  const calls=[];t.mock.method(globalThis,"fetch",async(...args)=>{calls.push(args);return new Response(JSON.stringify({success:true,data:empty}));});
  await service.chatRequest("token");
  const message={text:"Hello",requestId:"uuid",handoff:true};await service.chatRequest("token",message);
  assert.equal(calls[0][0],"https://cms.example.test/api/public/v1/sites/ampm/chat/messages");
  assert.equal(calls[0][1].method,"GET");assert.equal(calls[0][1].headers.Authorization,"Bearer token");assert.equal(calls[0][1].cache,"no-store");
  assert.deepEqual(JSON.parse(calls[1][1].body),message);
});
test("chat refuses missing API or CMS preview and reports malformed/network responses",async t=>{
  const alias=enabled=>({"@/hooks/data/cmsPreview":url("export const previewEnabled="+enabled+";")});
  for(const [env,preview] of [[{},false],[{VITE_CMS_API_URL:"/cms-api"},true]]){
    const api=await source("src/apis/chat.service.ts",alias(preview),env);assert.equal(api.chatConfigured,false);await assert.rejects(api.chatRequest("token"),/Chưa cấu hình/);
  }
  const api=await source("src/apis/chat.service.ts",alias(false),{VITE_CMS_API_URL:"/cms-api"});
  t.mock.method(globalThis,"fetch",async()=>new Response(JSON.stringify({success:true,data:{}})));
  await assert.rejects(api.chatRequest("token"),/chưa hợp lệ/);
  globalThis.fetch=async()=>{throw new TypeError("Offline");};await assert.rejects(api.chatRequest("token"),/Không kết nối/);
});
test("newsletter sends explicit consent, blocks missing consent and preview writes",async t=>{
  const fixture=url('export const ampmContent={};export const previewEnabled=false;export const usePreviewSnapshot=()=>null;');
  const aliases={"@/data/ampm-catalog":fixture,"./cmsPreview":fixture,"@/utils/flash-sale":import.meta.resolve("../src/utils/flash-sale.ts"),"@/data/local-flash-sale":import.meta.resolve("../src/data/local-flash-sale.ts")};
  const api=await source("src/hooks/data/useCmsContent.ts",aliases,{VITE_CMS_API_URL:"/cms-api",VITE_CMS_SITE_CODE:"ampm"});
  const calls=[];t.mock.method(globalThis,"fetch",async(...args)=>{calls.push(args);return new Response(JSON.stringify({success:true,data:{message:"OK"}}));});
  await assert.rejects(api.subscribeNewsletter("test@example.invalid",false),/đồng ý/);assert.equal(calls.length,0);
  await api.subscribeNewsletter("test@example.invalid",true);
  assert.equal(calls[0][0],"/cms-api/api/public/v1/sites/ampm/newsletter");
  assert.deepEqual(JSON.parse(calls[0][1].body),{email:"test@example.invalid",privacyConsent:true});
  const preview=url('export const previewEnabled=true;export const usePreviewSnapshot=()=>null;');
  const disabled=await source("src/hooks/data/useCmsContent.ts",{...aliases,"./cmsPreview":preview},{VITE_CMS_API_URL:"/cms-api",VITE_CMS_SITE_CODE:"ampm"});
  await assert.rejects(disabled.subscribeNewsletter("test@example.invalid",true));
});


async function localNewsletter() {
  const input = await readFile(new URL("../src/data/ampm-catalog.ts", import.meta.url), "utf8");
  const ast = ts.createSourceFile("ampm-catalog.ts", input, ts.ScriptTarget.Latest, true);
  let value;
  function visit(node) {
    if (ts.isPropertyAssignment(node) && node.name.getText(ast) === "newsletter") value = node.initializer;
    ts.forEachChild(node, visit);
  }
  visit(ast);
  assert.ok(value && ts.isObjectLiteralExpression(value), "Local AMPM must configure a newsletter.");
  return (await import(url("export const newsletter = " + value.getText(ast)))).newsletter;
}

async function renderNewsletter({ api = false, links = [], item } = {}) {
  const newsletter = item === undefined ? await localNewsletter() : item;
  const stub = url("export default function Stub() { return null; }");
  const fixture = url('export const cmsEnabled = ' + api + '; export const useCmsContent = () => ({ data: { content: { footerGroups: [{links:' + JSON.stringify(links) + '}] } } }); export const subscribeNewsletter = () => { throw new Error("SSR must not subscribe"); }; export const catalogProducts = () => []; export const vercelBannerLayouts = {};');
  const sections = await source("src/components/CmsSections.tsx", {
    "@/utils/flash-sale": import.meta.resolve("../src/utils/flash-sale.ts"),
    "@/apis/product.service": fixture,
    "./CmsLink": await sourceUrl("src/components/CmsLink.tsx"),
    "./FlashSaleCountdown": stub,
    "./ProductCard": stub,
    "./SkinNeedCard": stub,
    "@/hooks/data/useCmsContent": fixture,
    "@/config/vercel-banner-layouts": fixture,
  });
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(sections.CmsNewsletter, { item: newsletter })));
}

test("local AMPM newsletter renders editable email and unchecked required consent without an API", async () => {
  const html = await renderNewsletter();
  assert.match(html, /Nhận tin từ AMPM/);
  assert.match(html, /Nhập địa chỉ email của bạn/);
  assert.match(html, /Đăng ký nhận tin/);
  assert.match(html, /type="email"[^>]*required/);
  const checkbox = html.match(/<input[^>]*type="checkbox"[^>]*>/)?.[0] || "";
  assert.match(checkbox, /name="privacyConsent"/);
  assert.match(checkbox, /required/);
  assert.doesNotMatch(html, /disabled=|checked=/);
  assert.match(html, /Chính sách bảo mật đang được cập nhật/);
  assert.doesNotMatch(html, /href="/); // No fabricated policy URL.
});

test("newsletter uses the configured policy link when available", async () => {
  const html = await renderNewsletter({ api: true, links: [{ id: "privacy", label: "Chính sách bảo mật", linkUrl: "/chinh-sach-bao-mat", openInNewTab: false }] });
  assert.match(html, /href="\/chinh-sach-bao-mat" target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(html, /Chính sách bảo mật đang được cập nhật/);
});

test("an absent CMS newsletter stays absent instead of being replaced by the local newsletter", async () => {
  assert.equal(await renderNewsletter({ api: true, item: null }), "");
});

test("newsletter without an API rejects registration without any network request", async t => {
  const fixture = url('export const ampmContent={};export const previewEnabled=false;export const usePreviewSnapshot=()=>null;');
  const api = await source("src/hooks/data/useCmsContent.ts", {
    "@/data/ampm-catalog": fixture, "./cmsPreview": fixture,
    "@/utils/flash-sale": import.meta.resolve("../src/utils/flash-sale.ts"),
    "@/data/local-flash-sale": import.meta.resolve("../src/data/local-flash-sale.ts"),
  }, { VITE_CMS_API_URL: "", VITE_CMS_SITE_CODE: "ampm" });
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("Must not contact an API"); });
  await assert.rejects(api.subscribeNewsletter("local@example.invalid", true), /chưa sẵn sàng/);
  assert.equal(fetch.mock.callCount(), 0);
});
