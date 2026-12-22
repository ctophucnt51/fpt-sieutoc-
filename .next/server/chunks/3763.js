"use strict";exports.id=3763,exports.ids=[3763],exports.modules={73051:(t,e,n)=>{n.d(e,{B0:()=>y,MJ:()=>p,tr:()=>f});var i=n(94765),o=n(92048),r=n.n(o),a=n(55315),c=n.n(a),s=n(58648);let h=c().join(process.cwd(),"data"),g=c().join(process.cwd(),"src","data"),l=c().join(h,"siteConfig.json"),u=c().join(g,"siteConfig.json");function d(){if(r().existsSync(h)||r().mkdirSync(h,{recursive:!0}),!r().existsSync(l)){let t=r().existsSync(u)?r().readFileSync(u,"utf8"):JSON.stringify(s.J,null,2);JSON.parse(t);try{(0,i.hT)(l,t,!0)}catch(t){if("EEXIST"!==t.code)throw t}}}let b=[[/bảo\s*mật\s*tuyệt\s*đối/gi,"bảo mật an to\xe0n"],[/an\s*toàn\s*tuyệt\s*đối/gi,"an to\xe0n cao"],[/tuyệt\s*đối\s*cam\s*kết/gi,"cam kết r\xf5 r\xe0ng"],[/bảo\s*hành\s*và\s*bảo\s*trì\s*trọn\s*đời/gi,"bảo h\xe0nh v\xe0 bảo tr\xec trong suốt thời gian sử dụng"],[/bảo\s*hành\s*thiết\s*bị\s*trọn\s*đời/gi,"bảo h\xe0nh thiết bị ch\xednh h\xe3ng từ FPT Telecom"],[/bảo\s*hành\s*trọn\s*đời/gi,"bảo h\xe0nh ch\xednh h\xe3ng từ FPT Telecom"],[/bảo\s*trì\s*trọn\s*đời/gi,"bảo h\xe0nh ch\xednh h\xe3ng từ FPT Telecom"],[/Bảo\s*hành\s*và\s*bảo\s*trì\s*đường\s*truyền\s*trong\s*suốt\s*thời\s*gian\s*sử\s*dụng/gi,"Bảo h\xe0nh thiết bị ch\xednh h\xe3ng từ FPT Telecom"],[/Ưu\s*tiên\s*xử\s*lý\s*sự\s*cố\s*trong\s*vòng\s*60\s*phút/gi,"Hỗ trợ ưu ti\xean theo ch\xednh s\xe1ch doanh nghiệp FPT Telecom"],[/\s*và\s*hỗ\s*trợ\s*kỹ\s*thuật\s*theo\s*chính\s*sách\s*gói\s*cước/gi," theo ch\xednh s\xe1ch g\xf3i cước"],[/hỗ\s*trợ\s*kỹ\s*thuật/gi,"tư vấn lắp mới"],[/bảo\s*trì/gi,"bảo h\xe0nh ch\xednh h\xe3ng"],[/xử\s*lý\s*sự\s*cố/gi,"hỗ trợ theo ch\xednh s\xe1ch nh\xe0 mạng"],[/số\s*1\s*(việt\s*nam|thị\s*trường|thế\s*giới)/gi,"h\xe0ng đầu"],[/tốt\s*nhất\s*(thị\s*trường|việt\s*nam)/gi,"chất lượng cao"]];function m(t){if("string"==typeof t)return function(t){let e=t;for(let[t,n]of b)e=e.replace(t,n);return e}(t);if(Array.isArray(t))return t.map(t=>m(t));if(t&&"object"==typeof t){let e={};for(let[n,i]of Object.entries(t))e[n]=m(i);return e}return t}function p(){d();try{let t=r().readFileSync(l,"utf8"),e=JSON.parse(t),n={...s.J.contact,...e.contact||{}};return m({...s.J,...e,brand:{...s.J.brand,...e.brand||{}},contact:n,promo:{...s.J.promo,...e.promo||{}},tracking:{...s.J.tracking,...e.tracking||{}},telegram:{...s.J.telegram,...e.telegram||{}},disclaimer:{...s.J.disclaimer,...e.disclaimer||{}},packages:e.packages||s.J.packages,popularAreas:e.popularAreas||s.J.popularAreas})}catch(t){return console.error("Error reading dynamic config file, falling back to defaults:",t),s.J}}function f(t){d();let e=p(),n={...e.contact,...t.contact||{}};n.hotlineRaw&&(n.hotlineRaw=n.hotlineRaw.replace(/\D/g,""),n.hotlineTel=`tel:${n.hotlineRaw}`);let o=m({...e,...t,brand:{...e.brand,...t.brand||{}},contact:n,promo:{...e.promo,...t.promo||{}},tracking:{...e.tracking,...t.tracking||{}},telegram:{...e.telegram||{},...t.telegram||{}},disclaimer:{...e.disclaimer,...t.disclaimer||{}},packages:t.packages||e.packages,popularAreas:t.popularAreas||e.popularAreas});if((0,i.hT)(l,JSON.stringify(o,null,2)),r().existsSync(g))try{(0,i.hT)(u,JSON.stringify(o,null,2))}catch{}return o}function y(){if(d(),(0,i.hT)(l,JSON.stringify(s.J,null,2)),r().existsSync(g))try{(0,i.hT)(u,JSON.stringify(s.J,null,2))}catch{}return s.J}},94765:(t,e,n)=>{n.d(e,{JF:()=>y,hT:()=>T,j7:()=>f});var i=n(92048),o=n.n(i),r=n(19801),a=n.n(r),c=n(55315),s=n.n(c),h=n(84770),g=n.n(h);let l=a().hostname();function u(t){if(!Number.isInteger(t)||t<=0)return!1;try{return process.kill(t,0),!0}catch(e){let t=e.code;if("EPERM"===t)return!0;if("ESRCH"===t)return!1;return!0}}function d(t){let e;try{e=o().readFileSync(t,"utf8")}catch(t){if("ENOENT"===t.code)return null;throw t}try{let t=JSON.parse(e);if("number"!=typeof t?.pid||!Number.isInteger(t.pid)||t.pid<=0||"string"!=typeof t?.hostname||!t.hostname||"string"!=typeof t?.token||!t.token)return null;return t}catch{return null}}function b(t,e){let n=`${t}.${e.token}.tmp`,i=o().openSync(n,"wx",384);try{try{o().writeFileSync(i,JSON.stringify(e)),o().fsyncSync(i)}finally{o().closeSync(i)}o().linkSync(n,t)}finally{try{o().unlinkSync(n)}catch{}}}function m(t,e){let n=d(t);if(n&&n.token===e)try{o().unlinkSync(t)}catch(t){if("ENOENT"!==t.code)throw t}}function p(){return{pid:process.pid,hostname:l,token:g().randomUUID(),createdAt:Date.now()}}function f(t,e){o().mkdirSync(s().dirname(t),{recursive:!0}),function(t){let e=`${t}.lock`;try{if(o().statSync(e).isDirectory()){let t=Error(`Ph\xe1t hiện kh\xf3a legacy '${e}' — kh\xf4ng tự động x\xf3a theo thời gian; vui l\xf2ng x\xe1c minh kh\xf4ng c\xf2n tiến tr\xecnh ghi v\xe0 dọn thủ c\xf4ng.`);throw t.code="LEGACY_LOCK_PRESENT",t}}catch(t){if("ENOENT"===t.code)return;throw t}}(t);let n=`${t}.owner.lock`,i=p();try{b(n,i)}catch(t){if("EEXIST"===t.code){if(function(t){let e=d(t);if(!e||e.hostname!==l||u(e.pid))return!1;let n=`${t}.recover`,i=p();try{b(n,i)}catch(t){if("EEXIST"===t.code){let t=d(n);if(t&&t.hostname===l&&!u(t.pid))try{let e=d(n);e&&e.token===t.token&&!u(e.pid)&&o().unlinkSync(n)}catch{}}return!1}try{let n=d(t);if(!n)return!0;if(n.token!==e.token||n.hostname!==l||u(n.pid))return!1;return o().unlinkSync(t),!0}catch(t){if("ENOENT"===t.code)return!0;return!1}finally{m(n,i.token)}}(n))b(n,i);else throw t}else throw t}try{return e()}finally{m(n,i.token)}}async function y(t,e){for(let n=0;;n++){let i=!1;try{return f(t,()=>(i=!0,e()))}catch(e){let t=e.code;if(i||"EEXIST"!==t||n>=80)throw e;await new Promise(t=>setTimeout(t,10+20*Math.random()))}}}function T(t,e,n=!1){o().mkdirSync(s().dirname(t),{recursive:!0});let i=`${t}.${g().randomUUID()}.tmp`,r=o().openSync(i,"wx",384);try{try{o().writeFileSync(r,e),o().fsyncSync(r)}finally{o().closeSync(r)}n?o().linkSync(i,t):o().renameSync(i,t)}finally{try{o().unlinkSync(i)}catch{}}}},53763:(t,e,n)=>{n.d(e,{Db:()=>s,Hw:()=>h,dh:()=>a,s7:()=>c,tk:()=>r,wA:()=>g});var i=n(73051);function o(){try{let t=(0,i.MJ)().telegram||{},e=t.botToken||process.env.TELEGRAM_BOT_TOKEN||"",n=t.chatId||process.env.TELEGRAM_CHAT_ID||"",o="boolean"!=typeof t.enabled||t.enabled;return{botToken:e.trim(),chatId:n.trim(),enabled:o}}catch{return{botToken:process.env.TELEGRAM_BOT_TOKEN||"",chatId:process.env.TELEGRAM_CHAT_ID||"",enabled:!0}}}async function r(t){let{botToken:e,chatId:n,enabled:i}=o();if(!i)return{success:!1,message:"Th\xf4ng b\xe1o Telegram đang tắt trong cấu h\xecnh."};if(!e||!n)return{success:!1,message:"Chưa cấu h\xecnh Telegram Bot Token hoặc Chat ID."};let r=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),a=[t.address,t.area].filter(Boolean).join(", ")||"Chưa cung cấp",c=`
🔔 <b>C\xd3 ĐƠN ĐĂNG K\xdd LẮP MẠNG FPT MỚI!</b>
━━━━━━━━━━━━━━━━━━
👤 <b>Kh\xe1ch h\xe0ng:</b> ${l(t.fullName||"Kh\xe1ch h\xe0ng")}
📞 <b>Số điện thoại:</b> <a href="tel:${t.phone}">${t.phone}</a>
📍 <b>Địa chỉ:</b> ${l(a)}
📦 <b>G\xf3i quan t\xe2m:</b> ${l(t.packageInterested||"Chưa chọn g\xf3i")}
${t.note?`📝 <b>Ghi ch\xfa:</b> ${l(t.note)}
`:""}⏰ <b>Thời gian:</b> ${r}
🌐 <b>Trang tiếp nhận:</b> ${l(t.landingPage||"/")} (${l(t.leadLocation||"form")})
${t.utmTerm?`🔍 <b>Từ kh\xf3a t\xecm kiếm:</b> <code>${l(t.utmTerm)}</code>
`:""}${t.utmSource?`🎯 <b>Nguồn truy cập:</b> ${l(t.utmSource)} ${t.utmMedium?`(${l(t.utmMedium)})`:""} ${t.utmCampaign?`- ${l(t.utmCampaign)}`:""}
`:""}${t.gclid?`🔗 <b>Google Ads:</b> Kh\xe1ch từ quảng c\xe1o Google Search
`:""}━━━━━━━━━━━━━━━━━━
<i>Hệ thống tự động tiếp nhận từ gofpt.vn</i>
`.trim();try{let t=await fetch(`https://api.telegram.org/bot${e}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:c,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(8e3)}),i=await t.json();if(!t.ok||!i.ok)return console.warn("Telegram sendMessage error:",i),{success:!1,message:i.description||"Lỗi gửi Telegram Bot API"};return{success:!0}}catch(t){return console.error("sendTelegramNotification exception:",t),{success:!1,message:t?.message||"Lỗi kết nối tới Telegram API"}}}async function a(t,e){if(!t.trim()||!e.trim())return{success:!1,message:"Vui l\xf2ng nhập đầy đủ Bot Token v\xe0 Chat ID!"};let n=`
✅ <b>KẾT NỐI TELEGRAM BOT TH\xc0NH C\xd4NG!</b>
━━━━━━━━━━━━━━━━━━
Hệ thống tiếp nhận th\xf4ng b\xe1o đơn h\xe0ng của <b>gofpt.vn</b> đ\xe3 kết nối th\xe0nh c\xf4ng với Bot Telegram của bạn.
⏰ <b>Thời gian kiểm tra:</b> ${new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"})}
━━━━━━━━━━━━━━━━━━
<i>Khi kh\xe1ch h\xe0ng điền form, th\xf4ng tin sẽ được gửi tức th\xec v\xe0o nh\xf3m/k\xeanh n\xe0y!</i>
`.trim();try{let i=await fetch(`https://api.telegram.org/bot${t.trim()}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:e.trim(),text:n,parse_mode:"HTML"}),signal:AbortSignal.timeout(8e3)}),o=await i.json();if(i.ok&&o.ok)return{success:!0,message:"Đ\xe3 gửi tin nhắn thử nghiệm th\xe0nh c\xf4ng v\xe0o Telegram!"};return{success:!1,message:`Telegram b\xe1o lỗi: ${o.description||"Token hoặc Chat ID kh\xf4ng ch\xednh x\xe1c"}`}}catch(t){return{success:!1,message:`Kh\xf4ng thể kết nối Telegram API: ${t?.message||"Timeout hoặc lỗi mạng"}`}}}async function c(t){let{botToken:e,chatId:n,enabled:i}=o();if(!i||!e||!n)return!1;let r=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),a=t.keywords.length>0?t.keywords.join(", "):"Kh\xf4ng r\xf5",c=`
🚨 <b>CẢNH B\xc1O NGHI VẤN CLICK TẶC GOOGLE ADS!</b>
━━━━━━━━━━━━━━━━━━
🌐 <b>IP nghi vấn:</b> <code>${l(t.ip)}</code>
${t.reason?`⚠️ <b>L\xfd do:</b> ${l(t.reason)}
`:""}${t.isp?`🏢 <b>Nh\xe0 mạng:</b> ${l(t.isp)}
`:""}📍 <b>Vị tr\xed:</b> ${l(t.location||"Kh\xf4ng x\xe1c định")}
🔁 <b>Tần suất:</b> ${t.totalAdsClicks} lượt truy cập Ads (${t.uniqueGclids>0?`${t.uniqueGclids} m\xe3 GCLID`:"c\xf9ng phi\xean/lặp"})
🔍 <b>Từ kh\xf3a:</b> <code>${l(a)}</code>
${t.campaign?`🎯 <b>Chiến dịch:</b> ${l(t.campaign)}
`:""}📱 <b>Thiết bị:</b> ${l(t.device)}
⏰ <b>Thời gian:</b> ${r}
━━━━━━━━━━━━━━━━━━
👉 <i>Đ\xe3 lưu v\xe0o danh s\xe1ch IP chờ chặn tại https://gofpt.vn/admin — copy d\xe1n v\xe0o <b>Loại trừ IP</b> tr\xean Google Ads.</i>
`.trim();try{return(await fetch(`https://api.telegram.org/bot${e}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:c,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)})).ok}catch{return!1}}async function s(t){let{botToken:e,chatId:n,enabled:i}=o();if(!i||!e||!n)return!1;let r=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),a=void 0!==t.totalClicks||void 0!==t.totalImpressions?`📊 <b>GSC:</b> ${t.totalClicks??0} Clicks | ${t.totalImpressions??0} Hiển thị${t.avgPosition?` | Top TB: ${t.avgPosition.toFixed(1)}`:""}
`:"",c=t.highlights.length>0?`📌 <b>Điểm nổi bật:</b>
${t.highlights.map(t=>`• ${l(t)}`).join("\n")}
`:"",s=t.actionItems&&t.actionItems.length>0?`🚀 <b>Đề xuất tối ưu:</b>
${t.actionItems.map(t=>`→ ${l(t)}`).join("\n")}
`:"",h=`
📈 <b>B\xc1O C\xc1O HỆ THỐNG AUTO-SEO (GOFPT.VN)</b>
━━━━━━━━━━━━━━━━━━
🏷️ <b>${l(t.summaryTitle)}</b>
${a}${c}${s}⏰ <b>Thời gian:</b> ${r}
━━━━━━━━━━━━━━━━━━
<i>Tự động tổng hợp bởi Hệ thống Multi-Agent SEO</i>
`.trim();try{let t=await fetch(`https://api.telegram.org/bot${e}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:h,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)});if(!t.ok)return!1;let i=await t.json();return!0===i.ok}catch{return!1}}async function h(t){let{botToken:e,chatId:n,enabled:i}=o();if(!i||!e||!n)return!1;let r=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),a="Google Ads"===t.source,c="mobile"===t.device?"Điện thoại (Mobile)":"M\xe1y t\xednh (Desktop)",s=`https://gofpt.vn${t.path.startsWith("/")?t.path:`/${t.path}`}`,h=t.isp&&"Kh\xf4ng x\xe1c định"!==t.isp?`🏢 <b>Nh\xe0 mạng:</b> ${l(t.isp)}${t.asn?` (<code>${l(t.asn)}</code>)`:""}${"hosting"===t.ipCategory?" • ⚠️ <b>Datacenter/Bot</b>":"proxy"===t.ipCategory?" • \uD83D\uDEE1️ <b>VPN/Proxy</b>":""}
`:"",g=[t.networkType&&"Kh\xf4ng r\xf5"!==t.networkType?t.networkType:"",t.networkDetail||""].filter(Boolean).join(" • "),u=`
${a?"\uD83C\uDFAF":"\uD83D\uDD0E"} <b>${a?"KH\xc1CH TRUY CẬP TỪ GOOGLE ADS!":"KH\xc1CH TRUY CẬP TỪ GOOGLE SEARCH!"}</b>
━━━━━━━━━━━━━━━━━━
📡 <b>Nguồn:</b> ${l(t.source)} (${l(t.sourceDetail)})
🔗 <b>Trang đ\xedch:</b> ${l(s)}
${t.term?`🔍 <b>Từ kh\xf3a:</b> <code>${l(t.term)}</code>
`:""}${t.campaign?`📣 <b>Chiến dịch:</b> ${l(t.campaign)}
`:""}${t.gclid?`🏷️ <b>GCLID:</b> <code>${l(t.gclid.slice(0,32))}${t.gclid.length>32?"...":""}</code>
`:""}📍 <b>Vị tr\xed:</b> ${l(t.location||"Kh\xf4ng x\xe1c định")}
🌐 <b>IP:</b> <code>${l(t.ip)}</code>
${h}📱 <b>Thiết bị:</b> ${l(c)} • ${l(t.browser)} / ${l(t.os)}${g?` • ${l(g)}`:""}
⏰ <b>Thời gian:</b> ${r}
━━━━━━━━━━━━━━━━━━
<i>Th\xf4ng b\xe1o tự động theo thời gian thực • gofpt.vn</i>
`.trim();try{return(await fetch(`https://api.telegram.org/bot${e}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:u,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)})).ok}catch{return!1}}async function g(t){let{botToken:e,chatId:n,enabled:i}=o();if(!i||!e||!n)return!1;let r=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),a="hotline_click"===t.eventType?"Bấm gọi Hotline":"zalo_click"===t.eventType?"Bấm chat Zalo":"Gửi form đăng k\xfd",c=`
🕵️ <b>GIỮ CHUYỂN ĐỔI ẨN DANH (CHỜ DUYỆT)</b>
━━━━━━━━━━━━━━━━━━
⚡ <b>H\xe0nh động:</b> ${l(a)}
🔗 <b>Trang đ\xedch:</b> ${l(t.pagePath||"/")}
${t.packageName?`📦 <b>G\xf3i quan t\xe2m:</b> ${l(t.packageName)}
`:""}${t.utm_term?`🔍 <b>Từ kh\xf3a:</b> <code>${l(t.utm_term)}</code>
`:""}${t.utm_campaign?`📣 <b>Chiến dịch:</b> ${l(t.utm_campaign)}
`:""}${t.gclid?`🏷️ <b>GCLID:</b> <code>${l(t.gclid.slice(0,32))}${t.gclid.length>32?"...":""}</code>
`:""}${t.leadId?`🆔 <b>Lead ID:</b> <code>${l(t.leadId)}</code>
`:""}⏰ <b>Thời gian:</b> ${r}
━━━━━━━━━━━━━━━━━━
<i>Chưa gửi t\xedn hiệu cho Google Ads. V\xe0o /admin → Google Ads để duyệt nếu l\xe0 kh\xe1ch thật.</i>
`.trim();try{return(await fetch(`https://api.telegram.org/bot${e}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:c,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)})).ok}catch{return!1}}function l(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}}};