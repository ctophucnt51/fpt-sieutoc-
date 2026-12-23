import fs from "fs";
import path from "path";
import { Article, slugifyVietnamese } from "@/types/article";
import { runQaSafetyCheck } from "@/lib/seoAuditor";

export type { Article };
export { slugifyVietnamese };

const PERSISTENT_DIR = path.join(process.cwd(), "data");
const SEED_DIR = path.join(process.cwd(), "src", "data");
const ARTICLES_FILE_PATH = path.join(PERSISTENT_DIR, "articles.json");
const SEED_ARTICLES_FILE = path.join(SEED_DIR, "articles.json");

const INITIAL_ARTICLES: Article[] = [
  {
  "id": "art-ngoai-hang-anh-vong-12-fpt-play-2026",
  "slug": "lich-thi-dau-ngoai-hang-anh-vong-12-truc-tiep-fpt-play",
  "title": "Lịch Thi Đấu Ngoại Hạng Anh Vòng 12: Trực Tiếp Trọn Vẹn 10 Trận Đỉnh Cao Trên FPT Play",
  "excerpt": "Lịch thi đấu Ngoại Hạng Anh Vòng 12 mới nhất: Tâm điểm đại chiến Arsenal vs Man City, rực lửa derby Merseyside Everton vs Liverpool, MU quyết đấu Brentford. Trực tiếp trọn vẹn 10 trận chuẩn 4K Ultra HD trên FPT Play.",
  "content": "\n<p>Không khí <strong>Ngoại Hạng Anh (Premier League) Vòng 12</strong> đang nóng lên hơn bao giờ hết với hàng loạt cuộc đối đầu đầy duyên nợ diễn ra vào hai ngày cuối tuần <strong>28/11 và 29/11</strong>. Từ trận <strong>derby Merseyside</strong> rực lửa giữa Everton và Liverpool cho đến màn đại chiến phân định ngôi đầu giữa <strong>Arsenal và Manchester City</strong>, tất cả sẽ được phát sóng trực tiếp và trọn vẹn 10/10 trận đấu trên <strong>FPT Play</strong>.</p>\n\n<h2>1. Lịch thi đấu Ngoại Hạng Anh Vòng 12 trực tiếp trên FPT Play</h2>\n<p>Quý khán giả có thể theo dõi đầy đủ 10 trận đấu thuộc khuôn khổ Vòng 12 Ngoại Hạng Anh trên hệ thống kênh thể thao của FPT Play theo lịch thi đấu chi tiết dưới đây (giờ Việt Nam):</p>\n\n<div class=\"not-prose my-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs\">\n  <table class=\"w-full text-left text-xs sm:text-sm border-collapse\">\n    <thead>\n      <tr class=\"bg-slate-50 border-b border-slate-200 text-slate-900 font-bold\">\n        <th class=\"py-3 px-4\">Thời gian</th>\n        <th class=\"py-3 px-4\">Cặp đấu</th>\n        <th class=\"py-3 px-4 text-right\">Chất lượng phát sóng</th>\n      </tr>\n    </thead>\n    <tbody class=\"divide-y divide-slate-100 text-slate-700\">\n      <tr class=\"hover:bg-slate-50/70 transition-colors\">\n        <td class=\"py-3 px-4 font-semibold text-fpt-orange whitespace-nowrap\">03:00 | 28/11</td>\n        <td class=\"py-3 px-4 font-bold text-slate-900\">Nottingham Forest – Chelsea</td>\n        <td class=\"py-3 px-4 text-right\"><span class=\"inline-block px-2 py-0.5 rounded-md bg-red-50 text-red-600 border border-red-200 text-[11px] font-bold\">4K Ultra HD</span></td>\n      </tr>\n      <tr class=\"hover:bg-slate-50/70 transition-colors\">\n        <td class=\"py-3 px-4 font-medium text-slate-600 whitespace-nowrap\">22:00 | 28/11</td>\n        <td class=\"py-3 px-4 font-semibold text-slate-800\">Leeds United – Coventry City</td>\n        <td class=\"py-3 px-4 text-right text-xs text-slate-500 font-medium\">FPT Play Full HD</td>\n      </tr>\n      <tr class=\"hover:bg-slate-50/70 transition-colors bg-orange-50/30\">\n        <td class=\"py-3 px-4 font-semibold text-fpt-orange whitespace-nowrap\">22:00 | 28/11</td>\n        <td class=\"py-3 px-4 font-bold text-slate-900\">Manchester United – Brentford</td>\n        <td class=\"py-3 px-4 text-right\"><span class=\"inline-block px-2 py-0.5 rounded-md bg-orange-50 text-fpt-orange border border-orange-200 text-[11px] font-bold\">Tâm điểm</span></td>\n      </tr>\n      <tr class=\"hover:bg-slate-50/70 transition-colors\">\n        <td class=\"py-3 px-4 font-medium text-slate-600 whitespace-nowrap\">00:30 | 29/11</td>\n        <td class=\"py-3 px-4 font-semibold text-slate-800\">Ipswich Town – Aston Villa</td>\n        <td class=\"py-3 px-4 text-right text-xs text-slate-500 font-medium\">FPT Play Full HD</td>\n      </tr>\n      <tr class=\"hover:bg-slate-50/70 transition-colors bg-orange-50/30\">\n        <td class=\"py-3 px-4 font-semibold text-fpt-orange whitespace-nowrap\">19:00 | 29/11</td>\n        <td class=\"py-3 px-4 font-bold text-slate-900\">Everton – Liverpool <span class=\"text-xs font-normal text-slate-500\">(Derby Merseyside)</span></td>\n        <td class=\"py-3 px-4 text-right\"><span class=\"inline-block px-2 py-0.5 rounded-md bg-red-50 text-red-600 border border-red-200 text-[11px] font-bold\">4K Ultra HD</span></td>\n      </tr>\n      <tr class=\"hover:bg-slate-50/70 transition-colors\">\n        <td class=\"py-3 px-4 font-medium text-slate-600 whitespace-nowrap\">21:05 | 29/11</td>\n        <td class=\"py-3 px-4 font-semibold text-slate-800\">Brighton – Newcastle United</td>\n        <td class=\"py-3 px-4 text-right text-xs text-slate-500 font-medium\">FPT Play Full HD</td>\n      </tr>\n      <tr class=\"hover:bg-slate-50/70 transition-colors\">\n        <td class=\"py-3 px-4 font-medium text-slate-600 whitespace-nowrap\">21:05 | 29/11</td>\n        <td class=\"py-3 px-4 font-semibold text-slate-800\">Crystal Palace – Hull City</td>\n        <td class=\"py-3 px-4 text-right text-xs text-slate-500 font-medium\">FPT Play Full HD</td>\n      </tr>\n      <tr class=\"hover:bg-slate-50/70 transition-colors\">\n        <td class=\"py-3 px-4 font-medium text-slate-600 whitespace-nowrap\">21:05 | 29/11</td>\n        <td class=\"py-3 px-4 font-semibold text-slate-800\">Fulham – AFC Bournemouth</td>\n        <td class=\"py-3 px-4 text-right text-xs text-slate-500 font-medium\">FPT Play Full HD</td>\n      </tr>\n      <tr class=\"hover:bg-slate-50/70 transition-colors\">\n        <td class=\"py-3 px-4 font-medium text-slate-600 whitespace-nowrap\">21:05 | 29/11</td>\n        <td class=\"py-3 px-4 font-semibold text-slate-800\">Sunderland – Tottenham Hotspur</td>\n        <td class=\"py-3 px-4 text-right text-xs text-slate-500 font-medium\">FPT Play Full HD</td>\n      </tr>\n      <tr class=\"hover:bg-slate-50/70 transition-colors bg-orange-50/50\">\n        <td class=\"py-3 px-4 font-bold text-red-600 whitespace-nowrap\">23:30 | 29/11</td>\n        <td class=\"py-3 px-4 font-black text-slate-900\">Arsenal – Manchester City <span class=\"text-xs font-semibold text-fpt-orange\">(Đại chiến)</span></td>\n        <td class=\"py-3 px-4 text-right\"><span class=\"inline-block px-2 py-0.5 rounded-md bg-red-50 text-red-600 border border-red-200 text-[11px] font-bold\">4K Ultra HD</span></td>\n      </tr>\n    </tbody>\n  </table>\n</div>\n\n<h2>2. Những trận cầu tâm điểm không thể bỏ lỡ</h2>\n\n<h3><span class=\"text-fpt-orange\">2.1.</span> Arsenal – Manchester City (23h30 | 29/11): Đại chiến ngôi vương</h3>\n<p>Cuộc chạm trán tại sân Emirates được xem là tâm điểm lớn nhất của Vòng 12. <strong>Arsenal</strong> dưới thời Mikel Arteta đang cho thấy bản lĩnh phòng ngự chắc chắn cùng lối chơi kiểm soát chặt chẽ, trong khi <strong>Manchester City</strong> của Pep Guardiola luôn sẵn sàng trừng phạt mọi sai lầm bằng sức công phá của Erling Haaland. Pháo thủ hay Man City sẽ ca khúc khải hoàn sau 90 phút rực lửa?</p>\n\n<h3><span class=\"text-fpt-orange\">2.2.</span> Everton – Liverpool (19h00 | 29/11): Rực lửa Derby Merseyside</h3>\n<p>Những trận derby vùng Merseyside tại Goodison Park chưa bao giờ thiếu sự quyết liệt. Sắc đỏ <strong>Liverpool</strong> hành quân với mục tiêu giành trọn 3 điểm để củng cố vị thế, nhưng tinh thần chiến đấu không khoan nhượng của <strong>Everton</strong> trước khán giả nhà luôn ẩn chứa nhiều bất ngờ.</p>\n\n<h3><span class=\"text-fpt-orange\">2.3.</span> Manchester United – Brentford (22h00 | 28/11): Thử thách cho Quỷ Đỏ</h3>\n<p><strong>Manchester United</strong> cần một chiến thắng thuyết phục tại khung giờ vàng tối thứ Bảy để tạo đà tâm lý cho giai đoạn tăng tốc. Dù vậy, Brentford với lối đá chuyển trạng thái nhanh và kỷ luật vẫn luôn là đối thủ khó chịu với mọi đội bóng lớn.</p>\n\n<h3><span class=\"text-fpt-orange\">2.4.</span> Nottingham Forest – Chelsea (03h00 | 28/11): Mở màn chuẩn 4K</h3>\n<p>Trận đấu sớm nhất Vòng 12 là chuyến làm khách của <strong>Chelsea</strong> trên sân The City Ground. Cả hai đội đều sở hữu lối chơi giàu tốc độ, hứa hẹn mang đến bữa tiệc bóng đá cởi mở ngay từ rạng sáng 28/11.</p>\n\n<h2>3. Trực tiếp trọn vẹn Ngoại Hạng Anh trên FPT Play &amp; Internet Wi-Fi 6</h2>\n<p>Để tận hưởng trọn vẹn từng khoảnh khắc thăng hoa cùng trái bóng tròn mà không lo giật lag hay gián đoạn, quý khán giả có thể đồng hành cùng <strong>FPT Play</strong> – đơn vị phát sóng chính thức bản quyền Ngoại Hạng Anh tại Việt Nam:</p>\n<ul>\n  <li><strong>Phát sóng đầy đủ 10/10 trận đấu mỗi vòng:</strong> Không bỏ lỡ bất kỳ trận cầu nào ở mọi khung giờ.</li>\n  <li><strong>Hình ảnh sắc nét chuẩn 4K Ultra HD &amp; Full HD:</strong> Đường truyền mượt mà, bình luận tiếng Việt sôi động.</li>\n  <li><strong>Xem trực tiếp trên Smart TV không cần đầu thu Box:</strong> Hỗ trợ đa thiết bị từ TV, điện thoại, máy tính bảng đến laptop.</li>\n  <li><strong>Kết hợp đường truyền Internet Wi-Fi 6 siêu tốc:</strong> Tham khảo ngay <a href=\"/combo-ngoai-hang-anh\">gói Combo Internet + Ngoại Hạng Anh chỉ 220.000đ/tháng</a> hoặc <a href=\"/lap-mang-fpt\">các gói lắp mạng FPT Wi-Fi 6 tốc độ 1 Gbps</a> để có đường truyền ổn định tối đa cho gia đình và quán cà phê bóng đá.</li>\n</ul>\n\n<h2>4. Câu hỏi thường gặp khi xem Ngoại Hạng Anh trên FPT Play</h2>\n<div class=\"not-prose my-4 space-y-3\">\n  <div class=\"p-4 rounded-xl bg-slate-50/80 border border-slate-200/80\">\n    <p class=\"font-bold text-sm text-slate-900 mb-1\">FPT Play có phát sóng đầy đủ cả 10 trận Vòng 12 không?</p>\n    <p class=\"text-xs sm:text-sm text-slate-600 leading-relaxed\">Có. FPT Play phát sóng trực tiếp và trọn vẹn toàn bộ 10 trận đấu mỗi vòng của giải Ngoại Hạng Anh bản quyền tại Việt Nam.</p>\n  </div>\n  <div class=\"p-4 rounded-xl bg-slate-50/80 border border-slate-200/80\">\n    <p class=\"font-bold text-sm text-slate-900 mb-1\">Đăng ký Combo Internet FPT + FPT Play lắp đặt mất bao lâu?</p>\n    <p class=\"text-xs sm:text-sm text-slate-600 leading-relaxed\">Kỹ thuật viên FPT hỗ trợ khảo sát tuyến cáp 0đ và thi công lắp đặt hoàn tất trong vòng 24 giờ kể từ lúc đăng ký.</p>\n  </div>\n</div>\n\n<h2>5. Thông tin liên hệ tư vấn &amp; đăng ký lắp đặt</h2>\n<div class=\"not-prose my-4 p-4 sm:p-5 rounded-2xl bg-orange-50/70 border border-orange-200 text-slate-800 space-y-2 text-xs sm:text-sm\">\n  <p><strong>📍 Địa chỉ:</strong> Số 10 Phan Văn Trị, Phường Ninh Kiều, Thành phố Cần Thơ</p>\n  <p><strong>📞 Hotline hỗ trợ 24/7:</strong> <a href=\"tel:0878800400\" class=\"text-fpt-orange font-black hover:underline\">0878 800 400</a></p>\n  <p><strong>💬 Zalo tư vấn trực tiếp:</strong> <a href=\"https://zalo.me/0878800400\" target=\"_blank\" class=\"text-blue-600 font-bold hover:underline\">0878 800 400</a></p>\n  <p><strong>✉️ Email hỗ trợ:</strong> <a href=\"mailto:PhucNT51@fpt.com\" class=\"text-slate-900 font-semibold hover:underline\">PhucNT51@fpt.com</a></p>\n</div>\n",
  "category": "tin-tuc",
  "categoryName": "Tin Tức FPT",
  "thumbnail": "/images/banners/ngoai-hang-anh-vong-12-fpt-play.jpg",
  "author": "FPT Telecom Cần Thơ",
  "published": true,
  "featured": true,
  "views": 99,
  "readTimeMinutes": 4,
  "createdAt": "2026-11-25T15:00:00.000Z",
  "updatedAt": "2026-11-25T15:35:39.551Z"
},
  {
    id: "art-fpt-can-tho-khuyen-mai-2026",
    slug: "bang-gia-lap-mang-fpt-can-tho-khuyen-mai-moi-nhat",
    title: "Lắp Mạng FPT Cần Thơ: Bảng Giá Cước 2026 & Ưu Đãi Mới Nhất Tại FPT Cần Thơ",
    excerpt: "Tổng hợp chi tiết chương trình lắp mạng FPT Cần Thơ mới nhất 2026. Gói chỉ Internet Wi-Fi 6 từ 195.000đ/tháng, Combo Ngoại Hạng Anh 220.000đ/tháng (đã gồm VAT), khảo sát 0đ và lắp đặt trong 24 giờ.",
    content: `
      <h2>1. Tổng quan dịch vụ Lắp mạng FPT Cần Thơ</h2>
      <p>Dịch vụ <a href="/fpt-can-tho"><strong>lắp mạng FPT Cần Thơ</strong></a> hiện đã phủ sóng rộng khắp hạ tầng cáp quang băng rộng thế hệ mới tại các phường, xã trực thuộc Thành phố Cần Thơ. Với công nghệ cáp quang FTTH kết hợp chuẩn <a href="/wifi-6">Wi-Fi 6</a> tiên tiến, đường truyền đáp ứng ổn định cho học tập trực tuyến, giải trí 4K, bán hàng online và làm việc từ xa.</p>
      
      <h2>2. Bảng giá lắp mạng FPT Cần Thơ cho cá nhân &amp; gia đình</h2>
      <p>Khi đăng ký tại trang <a href="/fpt-can-tho">FPT Cần Thơ</a> hoặc xem chi tiết tại <a href="/bang-gia">bảng giá cước FPT</a>, khách hàng có thể chọn 2 nhóm gói cước phổ biến nhất (giá đã gồm 10% VAT):</p>
      <ul>
        <li><strong><a href="/lap-mang-fpt">Gói chỉ Internet Wi-Fi 6 (từ 195.000đ/tháng)</a>:</strong> Tốc độ truyền tải đến 1 Gbps (1000 Mbps), đáp ứng tốt cho 10 – 25 thiết bị đồng thời, trang bị Modem Wi-Fi 6 hai băng tần theo chính sách gói cước.</li>
        <li><strong><a href="/combo-ngoai-hang-anh">Gói Combo Internet + Truyền hình + Ngoại Hạng Anh (từ 220.000đ/tháng)</a>:</strong> Xem trực tiếp Bản quyền Ngoại Hạng Anh (EPL) cùng hệ thống kênh FPT Play trên Smart TV và điện thoại mà không cần đầu thu Box.</li>
      </ul>

      <h2>3. Chương trình hỗ trợ lắp đặt tại FPT Cần Thơ</h2>
      <p>Khách hàng hoàn tất thủ tục đăng ký <strong>lắp mạng FPT Cần Thơ</strong> được hỗ trợ đầy đủ theo chính sách gói cước &amp; khu vực:</p>
      <ul>
        <li><strong>Trang bị Modem Wi-Fi 6 &amp; hỗ trợ <a href="/camera-fpt">Camera FPT AI</a>:</strong> Camera thông minh độ phân giải Full HD, nhận diện chuyển động người bằng AI và lưu trữ Cloud chuẩn Tier III.</li>
        <li><strong>Khảo sát hạ tầng 0 đồng:</strong> Kỹ thuật viên kiểm tra port cáp quang và tư vấn vị trí đặt Modem tận nơi.</li>
        <li><strong>Thi công nhanh trong 24 giờ:</strong> Kéo cáp quang, cấu hình thiết bị và bàn giao đường truyền hoàn tất trong ngày.</li>
      </ul>

      <h2>4. Phạm vi phục vụ của FPT Cần Thơ</h2>
      <p>Hệ thống tiếp nhận đăng ký lắp mới tại 31 Phường và 72 Xã thuộc Thành phố Cần Thơ, cùng các khu vực lân cận như <a href="/fpt-hau-giang">FPT Hậu Giang</a> và <a href="/fpt-soc-trang">FPT Sóc Trăng</a>:</p>
      <ul>
        <li>Phường Ninh Kiều, Cái Khế, Tân An, An Bình, Thới An Đông, Bình Thủy, Long Tuyền, Cái Răng, Hưng Phú, Ô Môn, Phước Thới, Thới Long, Thốt Nốt, Thuận Hưng, Tân Lộc...</li>
        <li>Các xã Phong Điền, Nhơn Ái, Thới Lai, Đông Thuận, Cờ Đỏ, Vĩnh Thạnh, Thạnh Lộc, Vị Thanh, Ngã Bảy, Sóc Trăng, Vĩnh Châu...</li>
      </ul>

      <h2>5. Hướng dẫn liên hệ đăng ký lắp mạng FPT Cần Thơ</h2>
      <p>Khách hàng có nhu cầu tư vấn hoặc đăng ký <a href="/fpt-can-tho">lắp mạng FPT Cần Thơ</a> chỉ cần chuẩn bị ảnh Căn cước công dân (CCCD) và liên hệ qua:</p>
      <div class="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-slate-800 my-4">
        <p><strong>Địa chỉ hỗ trợ:</strong> Số 10 Phan Văn Trị, Phường Ninh Kiều, Thành phố Cần Thơ</p>
        <p class="mt-1"><strong>Hotline tư vấn 24/7:</strong> <a href="tel:0878800400" class="text-fpt-orange font-black">0878 800 400</a></p>
        <p class="mt-1"><strong>Zalo hỗ trợ trực tiếp:</strong> <a href="https://zalo.me/0878800400" target="_blank" class="text-blue-600 font-bold">0878 800 400</a></p>
        <p class="mt-1"><strong>Đăng ký trực tuyến:</strong> Điền thông tin kiểm tra hạ tầng tại <a href="/fpt-can-tho" class="text-fpt-orange font-bold">gofpt.vn/fpt-can-tho</a> để chuyên viên gọi lại sau 5 – 15 phút.</p>
      </div>
    `,
    category: "khuyen-mai",
    categoryName: "Khuyến Mãi",
    thumbnail: "/images/banners/combo-epl-official.jpg",
    author: "FPT Telecom Cần Thơ",
    published: true,
    featured: true,
    views: 1520,
    readTimeMinutes: 4,
    createdAt: "2026-10-20T08:30:00.000Z",
    updatedAt: "2026-12-09T15:56:00.000Z",
  },
  {
    id: "art-danh-gia-wifi-6-fpt",
    slug: "danh-gia-toc-do-wifi-6-khi-lap-mang-fpt-can-tho",
    title: "Đánh Giá Tốc Độ Wi-Fi 6 Khi Lắp Mạng FPT Cần Thơ Cho Hộ Gia Đình",
    excerpt: "Trải nghiệm thực tế tốc độ mạng Wi-Fi 6 khi đăng ký lắp mạng FPT Cần Thơ. Thiết bị Wi-Fi 6 thế hệ mới giúp sóng khỏe, ping dưới 10ms, phủ kín nhà phố nhiều tầng.",
    content: `
      <h2>1. Vì sao nên chọn Wi-Fi 6 khi lắp mạng FPT Cần Thơ?</h2>
      <p>Khi đăng ký <a href="/fpt-can-tho"><strong>lắp mạng FPT Cần Thơ</strong></a>, khách hàng được trang bị thiết bị Modem <a href="/wifi-6"><strong>Wi-Fi 6 chuẩn 802.11ax</strong></a> theo chính sách gói cước. So với thế hệ Wi-Fi 5 cũ, công nghệ mới trên các <a href="/lap-mang-fpt">gói Internet FPT</a> mang lại bước cải thiện rõ rệt về tốc độ và khả năng chịu tải nhiều thiết bị.</p>
      
      <h2>2. Kết quả đo kiểm thực tế tại Thành phố Cần Thơ</h2>
      <ul>
        <li><strong>Tốc độ đo được:</strong> Tốc độ tải về thực tế đạt từ 850 Mbps – 1000 Mbps trên đường truyền gói Sky (tham khảo <a href="/bang-gia">bảng giá gói cước FPT</a>).</li>
        <li><strong>Độ trễ (Ping):</strong> Giảm xuống dưới 10ms khi kết nối máy chủ trong nước, giúp chơi game trực tuyến và họp video ổn định, hạn chế giật lag.</li>
        <li><strong>Khả năng xuyên tường:</strong> Băng tần kép 2.4 GHz và 5 GHz với công nghệ Beamforming tập trung sóng đến thiết bị, phát ổn định qua 2 – 3 sàn bê tông tại nhà phố Cần Thơ.</li>
      </ul>

      <h2>3. Chính sách thiết bị &amp; tư vấn lắp mới tại Cần Thơ</h2>
      <p>Khách hàng đăng ký <a href="/fpt-can-tho">lắp mạng FPT Cần Thơ</a> được hưởng chính sách bảo hành thiết bị chính hãng từ nhà mạng FPT Telecom (tổng đài 1900 6600 hoặc ứng dụng Hi FPT). Khi cần kiểm tra tuyến cáp hoặc tư vấn lắp mới, vui lòng liên hệ Hotline <a href="tel:0878800400" class="text-fpt-orange font-black">0878 800 400</a>.</p>
    `,
    category: "huong-dan",
    categoryName: "Hướng Dẫn Kỹ Thuật",
    thumbnail: "/images/products/modem-wifi6-official.png",
    author: "Ban Kỹ Thuật FPT Cần Thơ",
    published: true,
    featured: false,
    views: 1040,
    readTimeMinutes: 3,
    createdAt: "2026-10-22T09:00:00.000Z",
    updatedAt: "2026-12-09T15:56:00.000Z",
  },
  {
    id: "art-camera-ai-fpt-an-toan",
    slug: "fpt-can-tho-tang-camera-ai-mien-phi-khi-lap-mang-moi",
    title: "FPT Cần Thơ Hỗ Trợ Camera AI An Ninh Cho Khách Hàng Lắp Mạng Mới",
    excerpt: "Tìm hiểu chương trình hỗ trợ Camera FPT AI an ninh 0đ theo chính sách gói cước khi đăng ký lắp mạng FPT Cần Thơ. Lưu trữ Cloud Việt Nam bảo mật chuẩn Tier III.",
    content: `
      <h2>1. Chương trình hỗ trợ Camera AI từ FPT Cần Thơ</h2>
      <p>Nhằm đồng hành cùng hộ gia đình và cửa hàng tại Thành phố Cần Thơ trong việc giám sát an ninh, dịch vụ <a href="/fpt-can-tho"><strong>lắp mạng FPT Cần Thơ</strong></a> triển khai chính sách hỗ trợ <a href="/camera-fpt"><strong>Camera FPT AI thông minh</strong></a> theo điều kiện gói cước và khu vực đăng ký mới.</p>
      
      <h2>2. Tính năng nổi bật của Camera AI FPT</h2>
      <ul>
        <li><strong>Nhận diện người thông minh bằng AI:</strong> Phân biệt chuyển động của con người với xe cộ hay thú cưng, giúp giảm cảnh báo nhầm.</li>
        <li><strong>Lưu trữ dữ liệu đám mây Cloud tại Việt Nam:</strong> Dữ liệu video được mã hóa trên hệ thống máy chủ đạt chuẩn quốc tế Tier III, hạn chế rủi ro mất dữ liệu khi hỏng thẻ nhớ.</li>
        <li><strong>Hình ảnh sắc nét Full HD ban đêm:</strong> Hồng ngoại tầm xa hỗ trợ quan sát rõ trong điều kiện thiếu sáng.</li>
        <li><strong>Đàm thoại 2 chiều:</strong> Dễ dàng trao đổi với người thân hoặc nhắc nhở giao nhận hàng từ xa qua ứng dụng FPT Camera.</li>
      </ul>

      <h2>3. Cách kiểm tra ưu đãi Camera AI khi lắp mạng mới</h2>
      <p>Để xem chi tiết thiết bị <a href="/camera-fpt">Camera FPT AI</a> và <a href="/bang-gia">bảng giá gói Internet Wi-Fi 6</a> áp dụng tại địa chỉ nhà bạn, hãy liên hệ Hotline <a href="tel:0878800400" class="text-fpt-orange font-black">0878 800 400</a> hoặc đăng ký trực tiếp tại <a href="/fpt-can-tho">trang FPT Cần Thơ</a> để được khảo sát 0đ và lắp đặt trong 24 giờ.</p>
    `,
    category: "tin-tuc",
    categoryName: "Tin Tức FPT",
    thumbnail: "/images/products/camera-iq3-official.jpg",
    author: "Chuyên Viên FPT Cần Thơ",
    published: true,
    featured: false,
    views: 920,
    readTimeMinutes: 3,
    createdAt: "2026-10-24T11:00:00.000Z",
    updatedAt: "2026-12-09T15:56:00.000Z",
  },
  {
    id: "art-lap-mang-fpt-soc-trang-2026",
    slug: "lap-mang-fpt-soc-trang-bang-gia-wifi-6-va-khu-vuc-ho-tro",
    title: "Lắp Mạng FPT Sóc Trăng: Bảng Giá Wi-Fi 6 Từ 195K & Khu Vực",
    excerpt: "Cập nhật bảng giá lắp mạng FPT Sóc Trăng 2026 từ 195.000đ/tháng (gồm VAT), Combo Ngoại Hạng Anh 220.000đ/tháng. Khảo sát 0đ, lắp nhanh 24h tại Sóc Trăng, Vĩnh Châu, Kế Sách.",
    content: `
      <h2>1. Nhu cầu lắp mạng FPT Sóc Trăng &amp; khu vực hỗ trợ</h2>
      <p>Dịch vụ <a href="/fpt-soc-trang"><strong>lắp mạng FPT Sóc Trăng</strong></a> hiện tiếp nhận khảo sát hạ tầng tận nơi 0đ tại trung tâm Phường Sóc Trăng, Phú Lợi, Mỹ Xuyên, khu vực KCN An Nghiệp và mở rộng sang Vĩnh Châu, Ngã Năm, Kế Sách, Trần Đề, Long Phú, Thạnh Trị.</p>

      <h2>2. Bảng giá cước Internet Wi-Fi 6 tại Sóc Trăng</h2>
      <p>Toàn bộ giá cước hiển thị trên <a href="/bang-gia">bảng giá FPT</a> và trang <a href="/fpt-soc-trang">FPT Sóc Trăng</a> đều đã bao gồm 10% VAT:</p>
      <ul>
        <li><strong><a href="/lap-mang-fpt">Gói SKY Wi-Fi 6 (từ 195.000đ/tháng)</a>:</strong> Tốc độ đến 1 Gbps, trang bị Modem Wi-Fi 6 hai băng tần theo chính sách gói cước, phù hợp hộ gia đình, nhà trọ và cửa hàng kinh doanh.</li>
        <li><strong><a href="/combo-ngoai-hang-anh">Combo Internet + Ngoại Hạng Anh (từ 220.000đ/tháng)</a>:</strong> Tích hợp đường truyền Wi-Fi 6 và truyền hình FPT Play xem trực tiếp bóng đá Ngoại Hạng Anh trên Smart TV.</li>
      </ul>

      <h2>3. Thủ tục &amp; thời gian lắp đặt tại Sóc Trăng</h2>
      <p>Khách hàng cá nhân chỉ cần ảnh CCCD 2 mặt. Sau khi chuyên viên kiểm tra port quang tại đúng địa chỉ ấp/khóm/phường, kỹ thuật viên khu vực Sóc Trăng sẽ hẹn lịch kéo cáp và bàn giao Wi-Fi trong vòng 24 giờ (chi tiết xem thêm tại <a href="/quy-trinh-lap-dat">quy trình lắp đặt 24h</a>).</p>

      <h2>4. Thông tin liên hệ tư vấn FPT Sóc Trăng</h2>
      <div class="not-prose my-4 p-4 sm:p-5 rounded-2xl bg-orange-50/70 border border-orange-200 text-slate-800 space-y-2 text-xs sm:text-sm">
        <p><strong>📍 Văn phòng hỗ trợ:</strong> Số 10 Phan Văn Trị, Phường Ninh Kiều, Thành phố Cần Thơ</p>
        <p><strong>📞 Hotline hỗ trợ 24/7:</strong> <a href="tel:0878800400" class="text-fpt-orange font-black hover:underline">0878 800 400</a></p>
        <p><strong>💬 Zalo kiểm tra hạ tầng:</strong> <a href="https://zalo.me/0878800400" target="_blank" class="text-blue-600 font-bold hover:underline">0878 800 400</a></p>
        <p><strong>✉️ Email hỗ trợ:</strong> <a href="mailto:PhucNT51@fpt.com" class="text-slate-900 font-semibold hover:underline">PhucNT51@fpt.com</a></p>
      </div>
    `,
    category: "khuyen-mai",
    categoryName: "Khuyến Mãi",
    thumbnail: "/images/products/internet-family.png",
    author: "FPT Telecom Cần Thơ",
    published: true,
    featured: false,
    views: 310,
    readTimeMinutes: 3,
    createdAt: "2026-12-09T15:00:00.000Z",
    updatedAt: "2026-12-09T15:56:00.000Z",
  },
  {
    id: "art-lap-mang-fpt-hau-giang-2026",
    slug: "lap-mang-fpt-hau-giang-vi-thanh-nga-bay-long-my",
    title: "Lắp Mạng FPT Hậu Giang Tại Vị Thanh, Ngã Bảy & Long Mỹ",
    excerpt: "Hướng dẫn đăng ký lắp mạng FPT Hậu Giang (Vị Thanh, Ngã Bảy, Long Mỹ, Châu Thành A, Phụng Hiệp). Cước từ 195.000đ/tháng đã gồm VAT, Modem Wi-Fi 6, lắp nhanh 24h.",
    content: `
      <h2>1. Hạ tầng cáp quang FPT tại khu vực Hậu Giang</h2>
      <p>Kênh tiếp nhận <a href="/fpt-hau-giang"><strong>lắp mạng FPT Hậu Giang</strong></a> hỗ trợ kiểm tra hạ tầng cáp quang FTTH tận nơi tại Phường Vị Thanh, Vị Tân, Ngã Bảy, Long Mỹ, khu vực KCN Sông Hậu (Châu Thành A) và Phụng Hiệp.</p>

      <h2>2. Các gói cước FPT Hậu Giang được chọn nhiều</h2>
      <ul>
        <li><strong><a href="/lap-mang-fpt">Gói chỉ Internet SKY (từ 195.000đ/tháng)</a>:</strong> Băng thông đến 1 Gbps, chịu tải ổn định nhiều điện thoại và laptop cùng lúc, trang bị Modem <a href="/wifi-6">Wi-Fi 6</a>.</li>
        <li><strong><a href="/combo-ngoai-hang-anh">Combo Internet + Truyền hình FPT Play (từ 220.000đ/tháng)</a>:</strong> Vừa có Wi-Fi tốc độ cao vừa xem truyền hình và Ngoại Hạng Anh bản quyền.</li>
      </ul>
      <p>Bạn có thể đối chiếu đầy đủ các mức cước theo tháng tại <a href="/bang-gia">bảng giá lắp mạng FPT</a> trước khi quyết định.</p>

      <h2>3. Quy trình kiểm tra tuyến cáp &amp; lắp đặt trong 24 giờ</h2>
      <p>Chỉ cần để lại số điện thoại và tên phường/xã tại trang <a href="/fpt-hau-giang">FPT Hậu Giang</a> hoặc tham khảo <a href="/quy-trinh-lap-dat">quy trình 4 bước lắp đặt</a>, nhân viên sẽ kiểm tra port cáp quang gần nhà bạn và điều phối kỹ thuật viên địa bàn lắp đặt trong 24 giờ.</p>

      <h2>4. Thông tin liên hệ tư vấn FPT Hậu Giang</h2>
      <div class="not-prose my-4 p-4 sm:p-5 rounded-2xl bg-orange-50/70 border border-orange-200 text-slate-800 space-y-2 text-xs sm:text-sm">
        <p><strong>📍 Văn phòng hỗ trợ:</strong> Số 10 Phan Văn Trị, Phường Ninh Kiều, Thành phố Cần Thơ</p>
        <p><strong>📞 Hotline hỗ trợ 24/7:</strong> <a href="tel:0878800400" class="text-fpt-orange font-black hover:underline">0878 800 400</a></p>
        <p><strong>💬 Zalo kiểm tra hạ tầng:</strong> <a href="https://zalo.me/0878800400" target="_blank" class="text-blue-600 font-bold hover:underline">0878 800 400</a></p>
        <p><strong>✉️ Email hỗ trợ:</strong> <a href="mailto:PhucNT51@fpt.com" class="text-slate-900 font-semibold hover:underline">PhucNT51@fpt.com</a></p>
      </div>
    `,
    category: "tin-tuc",
    categoryName: "Tin Tức FPT",
    thumbnail: "/images/products/modem-fpt-wifi6-real.png",
    author: "FPT Telecom Cần Thơ",
    published: true,
    featured: false,
    views: 280,
    readTimeMinutes: 3,
    createdAt: "2026-12-09T15:10:00.000Z",
    updatedAt: "2026-12-09T15:56:00.000Z",
  },
  {
    id: "art-so-sanh-goi-sky-va-combo-fpt-2026",
    slug: "so-sanh-goi-sky-fpt-195k-va-combo-ngoai-hang-anh-220k",
    title: "So Sánh Gói SKY FPT 195K & Combo Ngoại Hạng Anh 220K 2026",
    excerpt: "Nên chọn gói SKY FPT 195.000đ/tháng, gói GIGA hay Combo Ngoại Hạng Anh 220.000đ/tháng? Xem bảng so sánh tốc độ, thiết bị Wi-Fi 6 và thủ tục lắp đặt cho nhà trọ, hộ gia đình.",
    content: `
      <h2>1. Khi nào nên chọn gói SKY FPT 195.000đ/tháng?</h2>
      <p><a href="/lap-mang-fpt"><strong>Gói SKY FPT (từ 195.000đ/tháng, đã gồm 10% VAT)</strong></a> phù hợp với sinh viên, nhà trọ, căn hộ và hộ gia đình chủ yếu sử dụng Wi-Fi cho điện thoại, laptop, camera và làm việc trực tuyến mà không cần thêm gói truyền hình bản quyền thể thao.</p>

      <h2>2. Khi nào nên chọn Combo Internet + Ngoại Hạng Anh 220.000đ/tháng?</h2>
      <p>Chỉ chênh thêm 25.000đ/tháng, <a href="/combo-ngoai-hang-anh"><strong>Combo Giga + Ngoại Hạng Anh (220.000đ/tháng)</strong></a> bổ sung quyền xem truyền hình FPT Play và giải Ngoại Hạng Anh trên Smart TV, điện thoại, phù hợp gia đình có TV phòng khách hoặc quán cà phê nhỏ.</p>

      <h2>3. Thủ tục đăng ký nhanh theo từng khu vực</h2>
      <p>Khách hàng chỉ cần CCCD (không yêu cầu hộ khẩu tại nơi thuê trọ). Bạn có thể xem chi tiết <a href="/bang-gia">bảng giá các gói GIGA / SKY / META</a> hoặc chọn đúng trang khu vực để được kiểm tra hạ tầng 0đ: <a href="/fpt-can-tho">FPT Cần Thơ</a>, <a href="/fpt-soc-trang">FPT Sóc Trăng</a>, <a href="/fpt-hau-giang">FPT Hậu Giang</a>.</p>

      <h2>4. Thông tin liên hệ tư vấn chọn gói</h2>
      <div class="not-prose my-4 p-4 sm:p-5 rounded-2xl bg-orange-50/70 border border-orange-200 text-slate-800 space-y-2 text-xs sm:text-sm">
        <p><strong>📍 Văn phòng hỗ trợ:</strong> Số 10 Phan Văn Trị, Phường Ninh Kiều, Thành phố Cần Thơ</p>
        <p><strong>📞 Hotline hỗ trợ 24/7:</strong> <a href="tel:0878800400" class="text-fpt-orange font-black hover:underline">0878 800 400</a></p>
        <p><strong>💬 Zalo tư vấn trực tiếp:</strong> <a href="https://zalo.me/0878800400" target="_blank" class="text-blue-600 font-bold hover:underline">0878 800 400</a></p>
        <p><strong>✉️ Email hỗ trợ:</strong> <a href="mailto:PhucNT51@fpt.com" class="text-slate-900 font-semibold hover:underline">PhucNT51@fpt.com</a></p>
      </div>
    `,
    category: "goi-cuoc",
    categoryName: "Tư Vấn Gói Cước",
    thumbnail: "/images/banners/combo-vvip-official.jpg",
    author: "FPT Telecom Cần Thơ",
    published: true,
    featured: false,
    views: 250,
    readTimeMinutes: 3,
    createdAt: "2026-12-09T15:20:00.000Z",
    updatedAt: "2026-12-09T15:56:00.000Z",
  },
];

// Ensure articles file exists
const ARTICLE_COMPLIANCE_REPLACEMENTS: [RegExp, string][] = [
  [/hotro@lapmangfpt-sieutoc\.vn/gi, "PhucNT51@fpt.com"],
  [/118\s*Đường\s*30\/4[^<,\n]*/gi, "Số 10 Phan Văn Trị, Phường Ninh Kiều, Thành phố Cần Thơ"],
  [/an\s*toàn\s*tuyệt\s*đối/gi, "an toàn cao"],
  [/bảo\s*mật\s*tuyệt\s*đối/gi, "bảo mật cao"],
  [/tuyệt\s*đối\s*cam\s*kết/gi, "cam kết minh bạch"],
  [/bảo\s*hành\s*(?:thiết\s*bị\s*)?trọn\s*đời/gi, "bảo hành thiết bị chính hãng từ FPT Telecom"],
  [/bảo\s*trì\s*trọn\s*đời/gi, "bảo hành chính hãng từ FPT Telecom"],
  [/số\s*1\s*(việt\s*nam|thị\s*trường|thế\s*giới)/gi, "hàng đầu"],
  [/tốt\s*nhất\s*(thị\s*trường|việt\s*nam)/gi, "chất lượng cao"],
  [/đơn\s*giản\s*nhất\s*thị\s*trường/gi, "đơn giản, nhanh gọn"],
  [/giảm\s*99%/gi, "ưu đãi hấp dẫn"],
  [/100%\s*không\s*giật/gi, "ổn định, hạn chế giật"],
  [/hỗ\s*trợ\s*kỹ\s*thuật/gi, "tư vấn lắp mới"],
  [/tổng\s*đài\s*kỹ\s*thuật/gi, "tổng đài FPT Telecom 1900 6600"],
  [/bảo\s*trì\s*(?:kỹ\s*thuật|tận\s*nơi|suốt\s*quá\s*trình)?/gi, "bảo hành chính hãng từ FPT Telecom"],
  [/xử\s*lý\s*sự\s*cố/gi, "chăm sóc đường truyền qua tổng đài 1900 6600"],
  [/tuyệt\s*đối/gi, "cao"],
  [/100%\s+(?=cáp|tốc|miễn|bảo|chính|tại|không)/gi, "hệ thống "],
];

function sanitizeArticleCompliance(article: Article): { article: Article; changed: boolean } {
  let changed = false;
  const cleanStr = (input: string): string => {
    let out = input;
    for (const [re, rep] of ARTICLE_COMPLIANCE_REPLACEMENTS) {
      out = out.replace(re, rep);
    }
    if (out !== input) changed = true;
    return out;
  };
  const next: Article = {
    ...article,
    // Keep title/excerpt untouched here to avoid broken grammar from mid-sentence regex replace;
    // QA & Pre-Publish Gate flags policy issues for clean human/AI rewriting instead.
    content: cleanStr(article.content),
  };
  return { article: next, changed };
}

function ensureArticlesFile(): Article[] {
  try {
    if (!fs.existsSync(PERSISTENT_DIR)) {
      fs.mkdirSync(PERSISTENT_DIR, { recursive: true });
    }
    if (!fs.existsSync(ARTICLES_FILE_PATH)) {
      if (fs.existsSync(SEED_ARTICLES_FILE)) {
        try {
          fs.copyFileSync(SEED_ARTICLES_FILE, ARTICLES_FILE_PATH);
          const copied = fs.readFileSync(ARTICLES_FILE_PATH, "utf-8");
          return JSON.parse(copied) as Article[];
        } catch (copyErr) {
          console.error("Error copying seed articles:", copyErr);
        }
      }
      fs.writeFileSync(ARTICLES_FILE_PATH, JSON.stringify(INITIAL_ARTICLES, null, 2), "utf-8");
      return INITIAL_ARTICLES;
    }
    const data = fs.readFileSync(ARTICLES_FILE_PATH, "utf-8");
    const persistentArticles = JSON.parse(data) as Article[];
    if (fs.existsSync(SEED_ARTICLES_FILE)) {
      try {
        const seedData = fs.readFileSync(SEED_ARTICLES_FILE, "utf-8");
        const seedArticles = JSON.parse(seedData) as Article[];
        let hasNew = false;
        for (let i = 0; i < persistentArticles.length; i++) {
          const sanitized = sanitizeArticleCompliance(persistentArticles[i]);
          if (sanitized.changed) {
            persistentArticles[i] = sanitized.article;
            hasNew = true;
          }
        }
        for (const sa of seedArticles) {
          const matchedIndices = persistentArticles
            .map((pa, idx) =>
              pa.id === sa.id || pa.slug === sa.slug || pa.title === sa.title ? idx : -1
            )
            .filter((idx) => idx !== -1);
          if (matchedIndices.length === 0) {
            persistentArticles.unshift(sa);
            hasNew = true;
          } else {
            for (const existingIdx of matchedIndices) {
              const pa = persistentArticles[existingIdx];
              const hasLegacyViolation = /bảo\s*mật\s*tuyệt\s*đối|giảm\s*99%|an\s*toàn\s*tuyệt\s*đối/i.test(
                `${pa.title} ${pa.excerpt} ${pa.content}`
              );
              if (hasLegacyViolation || new Date(sa.updatedAt).getTime() > new Date(pa.updatedAt).getTime()) {
                persistentArticles[existingIdx] = {
                  ...pa,
                  title: sa.title,
                  excerpt: sa.excerpt,
                  content: sa.content,
                  updatedAt: sa.updatedAt,
                };
                hasNew = true;
              }
            }
          }
        }
        if (hasNew) {
          fs.writeFileSync(ARTICLES_FILE_PATH, JSON.stringify(persistentArticles, null, 2), "utf-8");
        }
      } catch {}
    }
    return persistentArticles;
  } catch (err) {
    console.error("Error reading articles file:", err);
    return INITIAL_ARTICLES;
  }
}

function sortArticlesByPinnedAndDate(list: Article[]): Article[] {
  return list.sort((a, b) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) {
      return a.featured ? -1 : 1;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

// Get all articles (for admin: all; for public: published only)
export function getAllArticles(includeUnpublished = false): Article[] {
  const articles = ensureArticlesFile();
  if (includeUnpublished) {
    return sortArticlesByPinnedAndDate(articles);
  }
  return sortArticlesByPinnedAndDate(articles.filter((a) => a.published));
}

// Get single article by slug
export function getArticleBySlug(slug: string, incrementViews = false): Article | null {
  const articles = ensureArticlesFile();
  const article = articles.find((a) => a.slug === slug);
  if (!article) return null;

  if (incrementViews) {
    article.views = (article.views || 0) + 1;
    saveAllArticles(articles);
  }
  return article;
}

// Get article by ID
export function getArticleById(id: string): Article | null {
  const articles = ensureArticlesFile();
  return articles.find((a) => a.id === id) || null;
}

// Save all articles
export function saveAllArticles(articles: Article[]): boolean {
  try {
    if (!fs.existsSync(PERSISTENT_DIR)) {
      fs.mkdirSync(PERSISTENT_DIR, { recursive: true });
    }
    fs.writeFileSync(ARTICLES_FILE_PATH, JSON.stringify(articles, null, 2), "utf-8");
    if (fs.existsSync(SEED_DIR)) {
      try {
        fs.writeFileSync(SEED_ARTICLES_FILE, JSON.stringify(articles, null, 2), "utf-8");
      } catch {}
    }
    return true;
  } catch (err) {
    console.error("Error saving articles file:", err);
    return false;
  }
}

// Create or update article
export function upsertArticle(articleData: Partial<Article>): { success: boolean; article?: Article; error?: string } {
  try {
    const articles = ensureArticlesFile();
    const now = new Date().toISOString();

    if (articleData.id) {
      // Update existing
      const index = articles.findIndex((a) => a.id === articleData.id);
      if (index === -1) {
        return { success: false, error: "Bài viết không tồn tại." };
      }

      // If title changed and no explicit slug provided, re-generate slug
      const slug = articleData.slug || slugifyVietnamese(articleData.title || articles[index].title);

      const updatedArticleRaw: Article = {
        ...articles[index],
        ...articleData,
        slug,
        updatedAt: now,
      };
      const { article: updatedArticle } = sanitizeArticleCompliance(updatedArticleRaw);
      if (updatedArticle.published) {
        const qa = runQaSafetyCheck({
          title: updatedArticle.title,
          description: updatedArticle.excerpt,
          contentHtml: updatedArticle.content,
        });
        if (!qa.googleAdsSafe) {
          return {
            success: false,
            error: `QA Gate chặn lưu bài viết do vi phạm chính sách Google Ads: ${qa.violations.join(" ")}`,
          };
        }
      }

      articles[index] = updatedArticle;
      if (!saveAllArticles(articles)) return { success: false, error: "Không lưu được bài viết." };
      return { success: true, article: updatedArticle };
    } else {
      // Create new
      if (!articleData.title || !articleData.content) {
        return { success: false, error: "Vui lòng nhập tiêu đề và nội dung bài viết." };
      }

      const normNewTitle = normalizeViDedupText(articleData.title);
      const baseNewSlug = normalizeBaseSlug(articleData.slug || articleData.title);
      const duplicate = articles.find(
        (a) =>
          normalizeViDedupText(a.title) === normNewTitle ||
          normalizeBaseSlug(a.slug) === baseNewSlug
      );
      if (duplicate) {
        return {
          success: false,
          error: `Bài viết trùng tiêu đề hoặc đường dẫn đã tồn tại ("${duplicate.title}").`,
        };
      }

      const id = `art-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      let slug = articleData.slug ? slugifyVietnamese(articleData.slug) : slugifyVietnamese(articleData.title);

      // Ensure slug uniqueness
      let counter = 1;
      let finalSlug = slug;
      while (articles.some((a) => a.slug === finalSlug)) {
        finalSlug = `${slug}-${counter}`;
        counter++;
      }

      // Calculate read time approx 200 words/min
      const words = (articleData.content || "").replace(/<[^>]*>/g, "").split(/\s+/).length;
      const readTimeMinutes = Math.max(1, Math.ceil(words / 200));

      const categoryNameMap: Record<string, string> = {
        "khuyen-mai": "Khuyến Mãi",
        "huong-dan": "Hướng Dẫn Kỹ Thuật",
        "tin-tuc": "Tin Tức FPT",
        "goi-cuoc": "Tư Vấn Gói Cước",
      };

      const category = articleData.category || "tin-tuc";

      const isPublished = articleData.published !== undefined ? articleData.published : true;
      // Auto-pin newest published article by default (and unpin previous auto-pinned ones)
      const shouldAutoPin = isPublished && articleData.featured !== false;
      if (shouldAutoPin) {
        for (const a of articles) {
          a.featured = false;
        }
      }

      const newArticleRaw: Article = {
        id,
        slug: finalSlug,
        title: articleData.title.trim(),
        excerpt: articleData.excerpt || articleData.content.replace(/<[^>]*>/g, "").substring(0, 160) + "...",
        content: articleData.content,
        category,
        categoryName: categoryNameMap[category] || "Tin Tức",
        thumbnail: articleData.thumbnail || "/images/banners/combo-epl-official.jpg",
        author: articleData.author || "FPT Telecom Cần Thơ",
        published: isPublished,
        featured: shouldAutoPin || Boolean(articleData.featured),
        views: 0,
        readTimeMinutes,
        createdAt: now,
        updatedAt: now,
      };
      const { article: newArticle } = sanitizeArticleCompliance(newArticleRaw);
      if (newArticle.published) {
        const qa = runQaSafetyCheck({
          title: newArticle.title,
          description: newArticle.excerpt,
          contentHtml: newArticle.content,
        });
        if (!qa.googleAdsSafe) {
          return {
            success: false,
            error: `QA Gate chặn xuất bản do vi phạm chính sách Google Ads: ${qa.violations.join(" ")}`,
          };
        }
      }

      articles.unshift(newArticle);
      if (!saveAllArticles(articles)) return { success: false, error: "Không lưu được bài viết." };
      return { success: true, article: newArticle };
    }
  } catch (err: any) {
    return { success: false, error: err.message || "Lỗi lưu bài viết." };
  }
}

const VI_BOILERPLATE_STOPWORDS = new Set([
  "fpt", "telecom", "can", "tho", "tp", "phuong", "xa", "quan", "huyen", "tinh",
  "toan", "quoc", "viet", "nam", "2025", "2026", "2027", "cach", "huong", "dan",
  "meo", "chia", "se", "tim", "hieu", "danh", "gia", "moi", "nhat", "chinh", "thuc",
  "tai", "cho", "va", "voi", "khi", "khong", "nhung", "cac", "bao", "nhieu", "nen",
  "hay", "la", "cua", "trong", "tren", "tu", "den", "lap", "mang", "internet", "cap",
  "quang", "goi", "cuoc", "bang", "gia", "uu", "dai", "khuyen", "mai", "dang", "ky",
  "nha", "wifi", "6", "nhanh", "on", "dinh", "sieu", "toc", "chi", "tiet", "chuan",
]);

export function normalizeViDedupText(input: string): string {
  return String(input || "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/wi[\s-]+fi/g, "wifi")
    .replace(/f[\s-]+game/g, "fgame")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeBaseSlug(slug: string): string {
  return slugifyVietnamese(String(slug || ""))
    .replace(/wi-fi/g, "wifi")
    .replace(/f-game/g, "fgame")
    .replace(/-\d+$/, "");
}

function extractCoreTopicTokens(input: string): string[] {
  const norm = normalizeViDedupText(input);
  if (!norm) return [];
  return Array.from(
    new Set(
      norm
        .split(" ")
        .filter((t) => t.length >= 2 && !VI_BOILERPLATE_STOPWORDS.has(t))
    )
  );
}

/**
 * Kiểm tra 2 tiêu đề / từ khóa / slug có trùng lặp hoặc cùng 1 chủ đề quá giống nhau hay không.
 * Được thiết kế để chặn bài viết lặp lại (vd: "cách đặt modem wi-fi 6..." vs "hướng dẫn đặt modem wifi 6..."),
 * nhưng KHÔNG chặn nhầm các bài Local SEO ở các phường/xã khác nhau (vd: Ninh Kiều vs Cái Răng).
 */
export function isSimilarArticleTopic(
  candidateText: string,
  existingTitle: string,
  existingSlug = "",
  candidateSlug = ""
): boolean {
  const normCand = normalizeViDedupText(candidateText);
  const normTitle = normalizeViDedupText(existingTitle);
  if (!normCand || !normTitle) return false;
  if (normCand === normTitle) return true;

  const baseCandSlug = normalizeBaseSlug(candidateSlug || candidateText);
  const baseExistSlug = normalizeBaseSlug(existingSlug || existingTitle);
  if (baseCandSlug && baseExistSlug) {
    if (baseCandSlug === baseExistSlug) return true;
    if (
      baseCandSlug.length >= 16 &&
      baseExistSlug.length >= 16 &&
      (baseExistSlug.includes(baseCandSlug) || baseCandSlug.includes(baseExistSlug))
    ) {
      return true;
    }
  }

  const rawA = new Set(normCand.split(" ").filter(Boolean));
  const rawB = new Set(normTitle.split(" ").filter(Boolean));
  const rawIntersection = Array.from(rawA).filter((t) => rawB.has(t)).length;
  const rawUnion = new Set(Array.from(rawA).concat(Array.from(rawB))).size;
  if (rawUnion > 0 && rawIntersection / rawUnion >= 0.75) {
    return true;
  }

  const coreA = extractCoreTopicTokens(candidateText);
  const coreB = extractCoreTopicTokens(existingTitle);
  if (coreA.length >= 2 && coreB.length >= 2) {
    const setB = new Set(coreB);
    const coreInter = coreA.filter((t) => setB.has(t)).length;
    const coreUnion = new Set([...coreA, ...coreB]).size;
    const coreJaccard = coreUnion > 0 ? coreInter / coreUnion : 0;
    const coreContainment = coreInter / Math.min(coreA.length, coreB.length);
    if (coreJaccard >= 0.6 || (coreInter >= 2 && coreContainment >= 0.75)) {
      return true;
    }
  }

  return false;
}

export function findSimilarArticle<T extends { title: string; slug: string }>(
  candidateTitleOrKeyword: string,
  articles: T[],
  candidateSlug = ""
): T | null {
  for (const art of articles) {
    if (isSimilarArticleTopic(candidateTitleOrKeyword, art.title, art.slug, candidateSlug)) {
      return art;
    }
  }
  return null;
}

// Delete article
export function deleteArticle(id: string): boolean {
  try {
    const articles = ensureArticlesFile();
    const filtered = articles.filter((a) => a.id !== id);
    if (filtered.length === articles.length) return false;
    saveAllArticles(filtered);
    return true;
  } catch (err) {
    console.error("Error deleting article:", err);
    return false;
  }
}
