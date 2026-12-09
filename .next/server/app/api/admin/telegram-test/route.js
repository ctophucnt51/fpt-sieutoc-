"use strict";(()=>{var e={};e.id=6943,e.ids=[6943],e.modules={399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},4770:e=>{e.exports=require("crypto")},2048:e=>{e.exports=require("fs")},5315:e=>{e.exports=require("path")},594:(e,t,n)=>{n.r(t),n.d(t,{originalPathname:()=>d,patchFetch:()=>b,requestAsyncStorage:()=>u,routeModule:()=>l,serverHooks:()=>m,staticGenerationAsyncStorage:()=>p});var i={};n.r(i),n.d(i,{POST:()=>h});var r=n(3278),a=n(5002),o=n(4877),s=n(1309),c=n(808),g=n(4536);async function h(e){if(!(0,c.S)(e))return s.NextResponse.json({success:!1,message:"Kh\xf4ng c\xf3 quyền truy cập."},{status:401});try{let{botToken:t,chatId:n}=await e.json(),i=await (0,g.dh)(t,n);return s.NextResponse.json(i)}catch(e){return s.NextResponse.json({success:!1,message:e?.message||"Lỗi xử l\xfd y\xeau cầu"},{status:500})}}let l=new r.AppRouteRouteModule({definition:{kind:a.x.APP_ROUTE,page:"/api/admin/telegram-test/route",pathname:"/api/admin/telegram-test",filename:"route",bundlePath:"app/api/admin/telegram-test/route"},resolvedPagePath:"/Users/macbookairm2/.gemini/antigravity/scratch/fpt-sieutoc/src/app/api/admin/telegram-test/route.ts",nextConfigOutput:"",userland:i}),{requestAsyncStorage:u,staticGenerationAsyncStorage:p,serverHooks:m}=l,d="/api/admin/telegram-test/route";function b(){return(0,o.patchFetch)({serverHooks:m,staticGenerationAsyncStorage:p})}},808:(e,t,n)=>{n.d(t,{C:()=>o,S:()=>a});var i=n(4770),r=n.n(i);function a(e){let t=e.cookies.get("fpt_admin_auth")?.value,n=e.headers.get("authorization")?.replace("Bearer ",""),i=function(){let e=process.env.SESSION_SECRET||"fpt_sieutoc_secret_key_2026";return r().createHmac("sha256",e).update("admin_authenticated").digest("hex")}();return t===i||n===i}let o=a},1404:(e,t,n)=>{n.d(t,{B0:()=>f,MJ:()=>d,tr:()=>b});var i=n(2048),r=n.n(i),a=n(5315),o=n.n(a),s=n(473);let c=o().join(process.cwd(),"data"),g=o().join(process.cwd(),"src","data"),h=o().join(c,"siteConfig.json"),l=o().join(g,"siteConfig.json");function u(){if(r().existsSync(c)||r().mkdirSync(c,{recursive:!0}),!r().existsSync(h)){if(r().existsSync(l))try{r().copyFileSync(l,h);return}catch(e){console.error("Error copying seed config to persistent data directory:",e)}r().writeFileSync(h,JSON.stringify(s.J,null,2),"utf8")}}let p=[[/bảo\s*mật\s*tuyệt\s*đối/gi,"bảo mật an to\xe0n"],[/an\s*toàn\s*tuyệt\s*đối/gi,"an to\xe0n cao"],[/tuyệt\s*đối\s*cam\s*kết/gi,"cam kết r\xf5 r\xe0ng"],[/bảo\s*hành\s*và\s*bảo\s*trì\s*trọn\s*đời/gi,"bảo h\xe0nh v\xe0 bảo tr\xec trong suốt thời gian sử dụng"],[/bảo\s*hành\s*thiết\s*bị\s*trọn\s*đời/gi,"bảo h\xe0nh thiết bị ch\xednh h\xe3ng"],[/bảo\s*hành\s*trọn\s*đời/gi,"bảo h\xe0nh theo ch\xednh s\xe1ch g\xf3i cước"],[/bảo\s*trì\s*trọn\s*đời/gi,"bảo tr\xec trong suốt thời gian sử dụng"],[/số\s*1\s*(việt\s*nam|thị\s*trường|thế\s*giới)/gi,"h\xe0ng đầu"],[/tốt\s*nhất\s*(thị\s*trường|việt\s*nam)/gi,"chất lượng cao"]];function m(e){if("string"==typeof e)return function(e){let t=e;for(let[e,n]of p)t=t.replace(e,n);return t}(e);if(Array.isArray(e))return e.map(e=>m(e));if(e&&"object"==typeof e){let t={};for(let[n,i]of Object.entries(e))t[n]=m(i);return t}return e}function d(){u();try{let e=r().readFileSync(h,"utf8"),t=JSON.parse(e),n={...s.J.contact,...t.contact||{}};return m({...s.J,...t,brand:{...s.J.brand,...t.brand||{}},contact:n,promo:{...s.J.promo,...t.promo||{}},tracking:{...s.J.tracking,...t.tracking||{}},telegram:{...s.J.telegram,...t.telegram||{}},disclaimer:{...s.J.disclaimer,...t.disclaimer||{}},packages:t.packages||s.J.packages,popularAreas:t.popularAreas||s.J.popularAreas})}catch(e){return console.error("Error reading dynamic config file, falling back to defaults:",e),s.J}}function b(e){u();let t=d(),n={...t.contact,...e.contact||{}};n.hotlineRaw&&(n.hotlineRaw=n.hotlineRaw.replace(/\D/g,""),n.hotlineTel=`tel:${n.hotlineRaw}`);let i=m({...t,...e,brand:{...t.brand,...e.brand||{}},contact:n,promo:{...t.promo,...e.promo||{}},tracking:{...t.tracking,...e.tracking||{}},telegram:{...t.telegram||{},...e.telegram||{}},disclaimer:{...t.disclaimer,...e.disclaimer||{}},packages:e.packages||t.packages,popularAreas:e.popularAreas||t.popularAreas});if(r().writeFileSync(h,JSON.stringify(i,null,2),"utf8"),r().existsSync(g))try{r().writeFileSync(l,JSON.stringify(i,null,2),"utf8")}catch{}return i}function f(){if(u(),r().writeFileSync(h,JSON.stringify(s.J,null,2),"utf8"),r().existsSync(g))try{r().writeFileSync(l,JSON.stringify(s.J,null,2),"utf8")}catch{}return s.J}},4536:(e,t,n)=>{n.d(t,{Db:()=>c,Hw:()=>g,dh:()=>o,s7:()=>s,tk:()=>a});var i=n(1404);function r(){try{let e=(0,i.MJ)().telegram||{},t=e.botToken||process.env.TELEGRAM_BOT_TOKEN||"",n=e.chatId||process.env.TELEGRAM_CHAT_ID||"",r="boolean"!=typeof e.enabled||e.enabled;return{botToken:t.trim(),chatId:n.trim(),enabled:r}}catch{return{botToken:process.env.TELEGRAM_BOT_TOKEN||"",chatId:process.env.TELEGRAM_CHAT_ID||"",enabled:!0}}}async function a(e){let{botToken:t,chatId:n,enabled:i}=r();if(!i)return{success:!1,message:"Th\xf4ng b\xe1o Telegram đang tắt trong cấu h\xecnh."};if(!t||!n)return{success:!1,message:"Chưa cấu h\xecnh Telegram Bot Token hoặc Chat ID."};let a=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),o=[e.address,e.area].filter(Boolean).join(", ")||"Chưa cung cấp",s=`
🔔 <b>C\xd3 ĐƠN ĐĂNG K\xdd LẮP MẠNG FPT MỚI!</b>
━━━━━━━━━━━━━━━━━━
👤 <b>Kh\xe1ch h\xe0ng:</b> ${h(e.fullName||"Kh\xe1ch h\xe0ng")}
📞 <b>Số điện thoại:</b> <a href="tel:${e.phone}">${e.phone}</a>
📍 <b>Địa chỉ:</b> ${h(o)}
📦 <b>G\xf3i quan t\xe2m:</b> ${h(e.packageInterested||"Chưa chọn g\xf3i")}
${e.note?`📝 <b>Ghi ch\xfa:</b> ${h(e.note)}
`:""}⏰ <b>Thời gian:</b> ${a}
🌐 <b>Trang tiếp nhận:</b> ${h(e.landingPage||"/")} (${h(e.leadLocation||"form")})
${e.utmTerm?`🔍 <b>Từ kh\xf3a t\xecm kiếm:</b> <code>${h(e.utmTerm)}</code>
`:""}${e.utmSource?`🎯 <b>Nguồn truy cập:</b> ${h(e.utmSource)} ${e.utmMedium?`(${h(e.utmMedium)})`:""} ${e.utmCampaign?`- ${h(e.utmCampaign)}`:""}
`:""}${e.gclid?`🔗 <b>Google Ads:</b> Kh\xe1ch từ quảng c\xe1o Google Search
`:""}━━━━━━━━━━━━━━━━━━
<i>Hệ thống tự động tiếp nhận từ gofpt.vn</i>
`.trim();try{let e=await fetch(`https://api.telegram.org/bot${t}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:s,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(8e3)}),i=await e.json();if(!e.ok||!i.ok)return console.warn("Telegram sendMessage error:",i),{success:!1,message:i.description||"Lỗi gửi Telegram Bot API"};return{success:!0}}catch(e){return console.error("sendTelegramNotification exception:",e),{success:!1,message:e?.message||"Lỗi kết nối tới Telegram API"}}}async function o(e,t){if(!e.trim()||!t.trim())return{success:!1,message:"Vui l\xf2ng nhập đầy đủ Bot Token v\xe0 Chat ID!"};let n=`
✅ <b>KẾT NỐI TELEGRAM BOT TH\xc0NH C\xd4NG!</b>
━━━━━━━━━━━━━━━━━━
Hệ thống tiếp nhận th\xf4ng b\xe1o đơn h\xe0ng của <b>gofpt.vn</b> đ\xe3 kết nối th\xe0nh c\xf4ng với Bot Telegram của bạn.
⏰ <b>Thời gian kiểm tra:</b> ${new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"})}
━━━━━━━━━━━━━━━━━━
<i>Khi kh\xe1ch h\xe0ng điền form, th\xf4ng tin sẽ được gửi tức th\xec v\xe0o nh\xf3m/k\xeanh n\xe0y!</i>
`.trim();try{let i=await fetch(`https://api.telegram.org/bot${e.trim()}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:t.trim(),text:n,parse_mode:"HTML"}),signal:AbortSignal.timeout(8e3)}),r=await i.json();if(i.ok&&r.ok)return{success:!0,message:"Đ\xe3 gửi tin nhắn thử nghiệm th\xe0nh c\xf4ng v\xe0o Telegram!"};return{success:!1,message:`Telegram b\xe1o lỗi: ${r.description||"Token hoặc Chat ID kh\xf4ng ch\xednh x\xe1c"}`}}catch(e){return{success:!1,message:`Kh\xf4ng thể kết nối Telegram API: ${e?.message||"Timeout hoặc lỗi mạng"}`}}}async function s(e){let{botToken:t,chatId:n,enabled:i}=r();if(!i||!t||!n)return!1;let a=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),o=e.keywords.length>0?e.keywords.join(", "):"Kh\xf4ng r\xf5",s=`
🚨 <b>CẢNH B\xc1O NGHI VẤN CLICK TẶC GOOGLE ADS!</b>
━━━━━━━━━━━━━━━━━━
🌐 <b>IP nghi vấn:</b> <code>${h(e.ip)}</code>
📍 <b>Vị tr\xed:</b> ${h(e.location||"Kh\xf4ng x\xe1c định")}
🔁 <b>Tần suất:</b> ${e.totalAdsClicks} lượt truy cập Ads (${e.uniqueGclids>0?`${e.uniqueGclids} m\xe3 GCLID`:"c\xf9ng phi\xean/lặp"})
🔍 <b>Từ kh\xf3a:</b> <code>${h(o)}</code>
${e.campaign?`🎯 <b>Chiến dịch:</b> ${h(e.campaign)}
`:""}📱 <b>Thiết bị:</b> ${h(e.device)}
⏰ <b>Thời gian:</b> ${a}
━━━━━━━━━━━━━━━━━━
👉 <i>H\xe3y copy IP <code>${h(e.ip)}</code> đưa v\xe0o mục <b>Loại trừ IP</b> tr\xean Google Ads hoặc kiểm tra tại https://gofpt.vn/admin</i>
`.trim();try{return(await fetch(`https://api.telegram.org/bot${t}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:s,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)})).ok}catch{return!1}}async function c(e){let{botToken:t,chatId:n,enabled:i}=r();if(!i||!t||!n)return!1;let a=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),o=void 0!==e.totalClicks||void 0!==e.totalImpressions?`📊 <b>GSC:</b> ${e.totalClicks??0} Clicks | ${e.totalImpressions??0} Hiển thị${e.avgPosition?` | Top TB: ${e.avgPosition.toFixed(1)}`:""}
`:"",s=e.highlights.length>0?`📌 <b>Điểm nổi bật:</b>
${e.highlights.map(e=>`• ${h(e)}`).join("\n")}
`:"",c=e.actionItems&&e.actionItems.length>0?`🚀 <b>Đề xuất tối ưu:</b>
${e.actionItems.map(e=>`→ ${h(e)}`).join("\n")}
`:"",g=`
📈 <b>B\xc1O C\xc1O HỆ THỐNG AUTO-SEO (GOFPT.VN)</b>
━━━━━━━━━━━━━━━━━━
🏷️ <b>${h(e.summaryTitle)}</b>
${o}${s}${c}⏰ <b>Thời gian:</b> ${a}
━━━━━━━━━━━━━━━━━━
<i>Tự động tổng hợp bởi Hệ thống Multi-Agent SEO</i>
`.trim();try{let e=await fetch(`https://api.telegram.org/bot${t}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:g,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)});if(!e.ok)return!1;let i=await e.json();return!0===i.ok}catch{return!1}}async function g(e){let{botToken:t,chatId:n,enabled:i}=r();if(!i||!t||!n)return!1;let a=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),o="Google Ads"===e.source,s="mobile"===e.device?"Điện thoại (Mobile)":"M\xe1y t\xednh (Desktop)",c=`https://gofpt.vn${e.path.startsWith("/")?e.path:`/${e.path}`}`,g=e.isp&&"Kh\xf4ng x\xe1c định"!==e.isp?`🏢 <b>Nh\xe0 mạng:</b> ${h(e.isp)}${e.asn?` (<code>${h(e.asn)}</code>)`:""}${"hosting"===e.ipCategory?" • ⚠️ <b>Datacenter/Bot</b>":"proxy"===e.ipCategory?" • \uD83D\uDEE1️ <b>VPN/Proxy</b>":""}
`:"",l=[e.networkType&&"Kh\xf4ng r\xf5"!==e.networkType?e.networkType:"",e.networkDetail||""].filter(Boolean).join(" • "),u=`
${o?"\uD83C\uDFAF":"\uD83D\uDD0E"} <b>${o?"KH\xc1CH TRUY CẬP TỪ GOOGLE ADS!":"KH\xc1CH TRUY CẬP TỪ GOOGLE SEARCH!"}</b>
━━━━━━━━━━━━━━━━━━
📡 <b>Nguồn:</b> ${h(e.source)} (${h(e.sourceDetail)})
🔗 <b>Trang đ\xedch:</b> ${h(c)}
${e.term?`🔍 <b>Từ kh\xf3a:</b> <code>${h(e.term)}</code>
`:""}${e.campaign?`📣 <b>Chiến dịch:</b> ${h(e.campaign)}
`:""}${e.gclid?`🏷️ <b>GCLID:</b> <code>${h(e.gclid.slice(0,32))}${e.gclid.length>32?"...":""}</code>
`:""}📍 <b>Vị tr\xed:</b> ${h(e.location||"Kh\xf4ng x\xe1c định")}
🌐 <b>IP:</b> <code>${h(e.ip)}</code>
${g}📱 <b>Thiết bị:</b> ${h(s)} • ${h(e.browser)} / ${h(e.os)}${l?` • ${h(l)}`:""}
⏰ <b>Thời gian:</b> ${a}
━━━━━━━━━━━━━━━━━━
<i>Th\xf4ng b\xe1o tự động theo thời gian thực • gofpt.vn</i>
`.trim();try{return(await fetch(`https://api.telegram.org/bot${t}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:u,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)})).ok}catch{return!1}}function h(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}}};var t=require("../../../../webpack-runtime.js");t.C(e);var n=e=>t(t.s=e),i=t.X(0,[9379,4833,473],()=>n(594));module.exports=i})();