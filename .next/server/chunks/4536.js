"use strict";exports.id=4536,exports.ids=[4536],exports.modules={1404:(e,t,n)=>{n.d(t,{B0:()=>T,MJ:()=>p,tr:()=>u});var i=n(92048),o=n.n(i),a=n(55315),r=n.n(a),s=n(20473);let c=r().join(process.cwd(),"data"),h=r().join(process.cwd(),"src","data"),g=r().join(c,"siteConfig.json"),l=r().join(h,"siteConfig.json");function b(){if(o().existsSync(c)||o().mkdirSync(c,{recursive:!0}),!o().existsSync(g)){if(o().existsSync(l))try{o().copyFileSync(l,g);return}catch(e){console.error("Error copying seed config to persistent data directory:",e)}o().writeFileSync(g,JSON.stringify(s.J,null,2),"utf8")}}let m=[[/bảo\s*mật\s*tuyệt\s*đối/gi,"bảo mật an to\xe0n"],[/an\s*toàn\s*tuyệt\s*đối/gi,"an to\xe0n cao"],[/tuyệt\s*đối\s*cam\s*kết/gi,"cam kết r\xf5 r\xe0ng"],[/bảo\s*hành\s*và\s*bảo\s*trì\s*trọn\s*đời/gi,"bảo h\xe0nh v\xe0 bảo tr\xec trong suốt thời gian sử dụng"],[/bảo\s*hành\s*thiết\s*bị\s*trọn\s*đời/gi,"bảo h\xe0nh thiết bị ch\xednh h\xe3ng từ FPT Telecom"],[/bảo\s*hành\s*trọn\s*đời/gi,"bảo h\xe0nh ch\xednh h\xe3ng từ FPT Telecom"],[/bảo\s*trì\s*trọn\s*đời/gi,"bảo h\xe0nh ch\xednh h\xe3ng từ FPT Telecom"],[/Bảo\s*hành\s*và\s*bảo\s*trì\s*đường\s*truyền\s*trong\s*suốt\s*thời\s*gian\s*sử\s*dụng/gi,"Bảo h\xe0nh thiết bị ch\xednh h\xe3ng từ FPT Telecom"],[/Ưu\s*tiên\s*xử\s*lý\s*sự\s*cố\s*trong\s*vòng\s*60\s*phút/gi,"Hỗ trợ ưu ti\xean theo ch\xednh s\xe1ch doanh nghiệp FPT Telecom"],[/\s*và\s*hỗ\s*trợ\s*kỹ\s*thuật\s*theo\s*chính\s*sách\s*gói\s*cước/gi," theo ch\xednh s\xe1ch g\xf3i cước"],[/hỗ\s*trợ\s*kỹ\s*thuật/gi,"tư vấn lắp mới"],[/bảo\s*trì/gi,"bảo h\xe0nh ch\xednh h\xe3ng"],[/xử\s*lý\s*sự\s*cố/gi,"hỗ trợ theo ch\xednh s\xe1ch nh\xe0 mạng"],[/số\s*1\s*(việt\s*nam|thị\s*trường|thế\s*giới)/gi,"h\xe0ng đầu"],[/tốt\s*nhất\s*(thị\s*trường|việt\s*nam)/gi,"chất lượng cao"]];function d(e){if("string"==typeof e)return function(e){let t=e;for(let[e,n]of m)t=t.replace(e,n);return t}(e);if(Array.isArray(e))return e.map(e=>d(e));if(e&&"object"==typeof e){let t={};for(let[n,i]of Object.entries(e))t[n]=d(i);return t}return e}function p(){b();try{let e=o().readFileSync(g,"utf8"),t=JSON.parse(e),n={...s.J.contact,...t.contact||{}};return d({...s.J,...t,brand:{...s.J.brand,...t.brand||{}},contact:n,promo:{...s.J.promo,...t.promo||{}},tracking:{...s.J.tracking,...t.tracking||{}},telegram:{...s.J.telegram,...t.telegram||{}},disclaimer:{...s.J.disclaimer,...t.disclaimer||{}},packages:t.packages||s.J.packages,popularAreas:t.popularAreas||s.J.popularAreas})}catch(e){return console.error("Error reading dynamic config file, falling back to defaults:",e),s.J}}function u(e){b();let t=p(),n={...t.contact,...e.contact||{}};n.hotlineRaw&&(n.hotlineRaw=n.hotlineRaw.replace(/\D/g,""),n.hotlineTel=`tel:${n.hotlineRaw}`);let i=d({...t,...e,brand:{...t.brand,...e.brand||{}},contact:n,promo:{...t.promo,...e.promo||{}},tracking:{...t.tracking,...e.tracking||{}},telegram:{...t.telegram||{},...e.telegram||{}},disclaimer:{...t.disclaimer,...e.disclaimer||{}},packages:e.packages||t.packages,popularAreas:e.popularAreas||t.popularAreas});if(o().writeFileSync(g,JSON.stringify(i,null,2),"utf8"),o().existsSync(h))try{o().writeFileSync(l,JSON.stringify(i,null,2),"utf8")}catch{}return i}function T(){if(b(),o().writeFileSync(g,JSON.stringify(s.J,null,2),"utf8"),o().existsSync(h))try{o().writeFileSync(l,JSON.stringify(s.J,null,2),"utf8")}catch{}return s.J}},34536:(e,t,n)=>{n.d(t,{Db:()=>c,Hw:()=>h,dh:()=>r,s7:()=>s,tk:()=>a,wA:()=>g});var i=n(1404);function o(){try{let e=(0,i.MJ)().telegram||{},t=e.botToken||process.env.TELEGRAM_BOT_TOKEN||"",n=e.chatId||process.env.TELEGRAM_CHAT_ID||"",o="boolean"!=typeof e.enabled||e.enabled;return{botToken:t.trim(),chatId:n.trim(),enabled:o}}catch{return{botToken:process.env.TELEGRAM_BOT_TOKEN||"",chatId:process.env.TELEGRAM_CHAT_ID||"",enabled:!0}}}async function a(e){let{botToken:t,chatId:n,enabled:i}=o();if(!i)return{success:!1,message:"Th\xf4ng b\xe1o Telegram đang tắt trong cấu h\xecnh."};if(!t||!n)return{success:!1,message:"Chưa cấu h\xecnh Telegram Bot Token hoặc Chat ID."};let a=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),r=[e.address,e.area].filter(Boolean).join(", ")||"Chưa cung cấp",s=`
🔔 <b>C\xd3 ĐƠN ĐĂNG K\xdd LẮP MẠNG FPT MỚI!</b>
━━━━━━━━━━━━━━━━━━
👤 <b>Kh\xe1ch h\xe0ng:</b> ${l(e.fullName||"Kh\xe1ch h\xe0ng")}
📞 <b>Số điện thoại:</b> <a href="tel:${e.phone}">${e.phone}</a>
📍 <b>Địa chỉ:</b> ${l(r)}
📦 <b>G\xf3i quan t\xe2m:</b> ${l(e.packageInterested||"Chưa chọn g\xf3i")}
${e.note?`📝 <b>Ghi ch\xfa:</b> ${l(e.note)}
`:""}⏰ <b>Thời gian:</b> ${a}
🌐 <b>Trang tiếp nhận:</b> ${l(e.landingPage||"/")} (${l(e.leadLocation||"form")})
${e.utmTerm?`🔍 <b>Từ kh\xf3a t\xecm kiếm:</b> <code>${l(e.utmTerm)}</code>
`:""}${e.utmSource?`🎯 <b>Nguồn truy cập:</b> ${l(e.utmSource)} ${e.utmMedium?`(${l(e.utmMedium)})`:""} ${e.utmCampaign?`- ${l(e.utmCampaign)}`:""}
`:""}${e.gclid?`🔗 <b>Google Ads:</b> Kh\xe1ch từ quảng c\xe1o Google Search
`:""}━━━━━━━━━━━━━━━━━━
<i>Hệ thống tự động tiếp nhận từ gofpt.vn</i>
`.trim();try{let e=await fetch(`https://api.telegram.org/bot${t}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:s,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(8e3)}),i=await e.json();if(!e.ok||!i.ok)return console.warn("Telegram sendMessage error:",i),{success:!1,message:i.description||"Lỗi gửi Telegram Bot API"};return{success:!0}}catch(e){return console.error("sendTelegramNotification exception:",e),{success:!1,message:e?.message||"Lỗi kết nối tới Telegram API"}}}async function r(e,t){if(!e.trim()||!t.trim())return{success:!1,message:"Vui l\xf2ng nhập đầy đủ Bot Token v\xe0 Chat ID!"};let n=`
✅ <b>KẾT NỐI TELEGRAM BOT TH\xc0NH C\xd4NG!</b>
━━━━━━━━━━━━━━━━━━
Hệ thống tiếp nhận th\xf4ng b\xe1o đơn h\xe0ng của <b>gofpt.vn</b> đ\xe3 kết nối th\xe0nh c\xf4ng với Bot Telegram của bạn.
⏰ <b>Thời gian kiểm tra:</b> ${new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"})}
━━━━━━━━━━━━━━━━━━
<i>Khi kh\xe1ch h\xe0ng điền form, th\xf4ng tin sẽ được gửi tức th\xec v\xe0o nh\xf3m/k\xeanh n\xe0y!</i>
`.trim();try{let i=await fetch(`https://api.telegram.org/bot${e.trim()}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:t.trim(),text:n,parse_mode:"HTML"}),signal:AbortSignal.timeout(8e3)}),o=await i.json();if(i.ok&&o.ok)return{success:!0,message:"Đ\xe3 gửi tin nhắn thử nghiệm th\xe0nh c\xf4ng v\xe0o Telegram!"};return{success:!1,message:`Telegram b\xe1o lỗi: ${o.description||"Token hoặc Chat ID kh\xf4ng ch\xednh x\xe1c"}`}}catch(e){return{success:!1,message:`Kh\xf4ng thể kết nối Telegram API: ${e?.message||"Timeout hoặc lỗi mạng"}`}}}async function s(e){let{botToken:t,chatId:n,enabled:i}=o();if(!i||!t||!n)return!1;let a=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),r=e.keywords.length>0?e.keywords.join(", "):"Kh\xf4ng r\xf5",s=`
🚨 <b>CẢNH B\xc1O NGHI VẤN CLICK TẶC GOOGLE ADS!</b>
━━━━━━━━━━━━━━━━━━
🌐 <b>IP nghi vấn:</b> <code>${l(e.ip)}</code>
${e.reason?`⚠️ <b>L\xfd do:</b> ${l(e.reason)}
`:""}${e.isp?`🏢 <b>Nh\xe0 mạng:</b> ${l(e.isp)}
`:""}📍 <b>Vị tr\xed:</b> ${l(e.location||"Kh\xf4ng x\xe1c định")}
🔁 <b>Tần suất:</b> ${e.totalAdsClicks} lượt truy cập Ads (${e.uniqueGclids>0?`${e.uniqueGclids} m\xe3 GCLID`:"c\xf9ng phi\xean/lặp"})
🔍 <b>Từ kh\xf3a:</b> <code>${l(r)}</code>
${e.campaign?`🎯 <b>Chiến dịch:</b> ${l(e.campaign)}
`:""}📱 <b>Thiết bị:</b> ${l(e.device)}
⏰ <b>Thời gian:</b> ${a}
━━━━━━━━━━━━━━━━━━
👉 <i>Đ\xe3 lưu v\xe0o danh s\xe1ch IP chờ chặn tại https://gofpt.vn/admin — copy d\xe1n v\xe0o <b>Loại trừ IP</b> tr\xean Google Ads.</i>
`.trim();try{return(await fetch(`https://api.telegram.org/bot${t}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:s,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)})).ok}catch{return!1}}async function c(e){let{botToken:t,chatId:n,enabled:i}=o();if(!i||!t||!n)return!1;let a=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),r=void 0!==e.totalClicks||void 0!==e.totalImpressions?`📊 <b>GSC:</b> ${e.totalClicks??0} Clicks | ${e.totalImpressions??0} Hiển thị${e.avgPosition?` | Top TB: ${e.avgPosition.toFixed(1)}`:""}
`:"",s=e.highlights.length>0?`📌 <b>Điểm nổi bật:</b>
${e.highlights.map(e=>`• ${l(e)}`).join("\n")}
`:"",c=e.actionItems&&e.actionItems.length>0?`🚀 <b>Đề xuất tối ưu:</b>
${e.actionItems.map(e=>`→ ${l(e)}`).join("\n")}
`:"",h=`
📈 <b>B\xc1O C\xc1O HỆ THỐNG AUTO-SEO (GOFPT.VN)</b>
━━━━━━━━━━━━━━━━━━
🏷️ <b>${l(e.summaryTitle)}</b>
${r}${s}${c}⏰ <b>Thời gian:</b> ${a}
━━━━━━━━━━━━━━━━━━
<i>Tự động tổng hợp bởi Hệ thống Multi-Agent SEO</i>
`.trim();try{let e=await fetch(`https://api.telegram.org/bot${t}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:h,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)});if(!e.ok)return!1;let i=await e.json();return!0===i.ok}catch{return!1}}async function h(e){let{botToken:t,chatId:n,enabled:i}=o();if(!i||!t||!n)return!1;let a=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),r="Google Ads"===e.source,s="mobile"===e.device?"Điện thoại (Mobile)":"M\xe1y t\xednh (Desktop)",c=`https://gofpt.vn${e.path.startsWith("/")?e.path:`/${e.path}`}`,h=e.isp&&"Kh\xf4ng x\xe1c định"!==e.isp?`🏢 <b>Nh\xe0 mạng:</b> ${l(e.isp)}${e.asn?` (<code>${l(e.asn)}</code>)`:""}${"hosting"===e.ipCategory?" • ⚠️ <b>Datacenter/Bot</b>":"proxy"===e.ipCategory?" • \uD83D\uDEE1️ <b>VPN/Proxy</b>":""}
`:"",g=[e.networkType&&"Kh\xf4ng r\xf5"!==e.networkType?e.networkType:"",e.networkDetail||""].filter(Boolean).join(" • "),b=`
${r?"\uD83C\uDFAF":"\uD83D\uDD0E"} <b>${r?"KH\xc1CH TRUY CẬP TỪ GOOGLE ADS!":"KH\xc1CH TRUY CẬP TỪ GOOGLE SEARCH!"}</b>
━━━━━━━━━━━━━━━━━━
📡 <b>Nguồn:</b> ${l(e.source)} (${l(e.sourceDetail)})
🔗 <b>Trang đ\xedch:</b> ${l(c)}
${e.term?`🔍 <b>Từ kh\xf3a:</b> <code>${l(e.term)}</code>
`:""}${e.campaign?`📣 <b>Chiến dịch:</b> ${l(e.campaign)}
`:""}${e.gclid?`🏷️ <b>GCLID:</b> <code>${l(e.gclid.slice(0,32))}${e.gclid.length>32?"...":""}</code>
`:""}📍 <b>Vị tr\xed:</b> ${l(e.location||"Kh\xf4ng x\xe1c định")}
🌐 <b>IP:</b> <code>${l(e.ip)}</code>
${h}📱 <b>Thiết bị:</b> ${l(s)} • ${l(e.browser)} / ${l(e.os)}${g?` • ${l(g)}`:""}
⏰ <b>Thời gian:</b> ${a}
━━━━━━━━━━━━━━━━━━
<i>Th\xf4ng b\xe1o tự động theo thời gian thực • gofpt.vn</i>
`.trim();try{return(await fetch(`https://api.telegram.org/bot${t}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:b,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)})).ok}catch{return!1}}async function g(e){let{botToken:t,chatId:n,enabled:i}=o();if(!i||!t||!n)return!1;let a=new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:!1}),r="hotline_click"===e.eventType?"Bấm gọi Hotline":"zalo_click"===e.eventType?"Bấm chat Zalo":"Gửi form đăng k\xfd",s=`
🕵️ <b>GIỮ CHUYỂN ĐỔI ẨN DANH (CHỜ DUYỆT)</b>
━━━━━━━━━━━━━━━━━━
⚡ <b>H\xe0nh động:</b> ${l(r)}
🔗 <b>Trang đ\xedch:</b> ${l(e.pagePath||"/")}
${e.packageName?`📦 <b>G\xf3i quan t\xe2m:</b> ${l(e.packageName)}
`:""}${e.utm_term?`🔍 <b>Từ kh\xf3a:</b> <code>${l(e.utm_term)}</code>
`:""}${e.utm_campaign?`📣 <b>Chiến dịch:</b> ${l(e.utm_campaign)}
`:""}${e.gclid?`🏷️ <b>GCLID:</b> <code>${l(e.gclid.slice(0,32))}${e.gclid.length>32?"...":""}</code>
`:""}${e.leadId?`🆔 <b>Lead ID:</b> <code>${l(e.leadId)}</code>
`:""}⏰ <b>Thời gian:</b> ${a}
━━━━━━━━━━━━━━━━━━
<i>Chưa gửi t\xedn hiệu cho Google Ads. V\xe0o /admin → Google Ads để duyệt nếu l\xe0 kh\xe1ch thật.</i>
`.trim();try{return(await fetch(`https://api.telegram.org/bot${t}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:n,text:s,parse_mode:"HTML",disable_web_page_preview:!0}),signal:AbortSignal.timeout(6e3)})).ok}catch{return!1}}function l(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}}};