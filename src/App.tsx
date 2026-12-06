"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  Clipboard,
  FileText,
  ImageIcon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Mode = "copy" | "image" | "portrait";
type FormData = Record<string, string>;

const copyUses = [
  ["listing", "標準物件銷售文"],
  ["facebook", "Facebook吸睛貼文"],
  ["titles", "物件標題生成"],
  ["audiences", "同物件、不同客群"],
  ["lifestyle", "生活情境式文案"],
  ["video", "30秒看屋短影音"],
  ["brand-positioning", "個人品牌定位"],
  ["self-introduction", "個人簡介／自我介紹"],
  ["knowledge", "專業知識分享"],
  ["service-story", "成交故事／服務案例"],
  ["local-expert", "在地生活圈專家"],
  ["brand-calendar", "個人品牌內容月曆"],
  ["manager-view", "主管觀點／帶人理念"],
  ["recruiting", "團隊文化／人才招募"],
] as const;

const imageUses = [
  ["standard", "專業標準物件海報"],
  ["fb-poster", "Facebook吸睛海報"],
  ["sold", "賀成交海報"],
  ["591-cover", "591物件首圖"],
  ["luxury", "高總價豪宅海報"],
  ["first-home", "首購族住宅海報"],
  ["family", "換屋家庭海報"],
  ["transit", "捷運宅／交通型海報"],
  ["school", "學區宅海報"],
  ["apartment", "公寓／無電梯海報"],
  ["townhouse", "透天住宅海報"],
  ["shop-sale", "店面銷售海報"],
  ["shop-rent", "店面出租海報"],
  ["farm", "農地銷售海報"],
  ["building-land", "建地銷售海報"],
  ["factory", "工業廠房海報"],
  ["price-cut", "降價／價格調整海報"],
  ["exclusive", "專任委託海報"],
  ["new-listing", "新物件開箱海報"],
  ["personal-brand", "個人品牌＋物件海報"],
  ["festival-card", "節日賀圖"],
  ["greeting-card", "問候圖卡"],
  ["room-makeover", "房屋空間變裝"],
] as const;

const portraitUses = [
  ["business-suit", "專業西裝形象照"],
  ["smart-casual", "休閒商務"],
  ["resume-headshot", "履歷／證件照"],
  ["realtor-suit", "房仲個人品牌（西裝）"],
  ["realtor-polo", "房仲個人品牌（POLO）"],
  ["executive", "高階主管形象照"],
  ["outdoor-lifestyle", "戶外陽光照"],
  ["formal-event", "正式禮服／會場造型"],
] as const;

const visualStyleOptions = [
  "專業",
  "溫馨",
  "現代",
  "清楚",
  "可信任",
  "科技",
] as const;

const colorOptions = [
  "紅",
  "綠＋黃",
  "深藍色＋金／古銅",
  "黑灰＋明亮霓虹",
  "自訂",
] as const;

const callToActionOptions = [
  "自動設計（依物件特色變化）",
  "喜歡就出價，成家的事交給我",
  "看中就出手，我陪你談成家",
  "心動別錯過，出價我來協助",
  "勇敢出價，理想家更近一步",
  "你的理想價，我來努力談",
  "喜歡這個家，我陪你爭取",
  "自訂",
] as const;

const copyDirections: Record<string, string> = {
  listing:
    "根據本次提供的物件資料，撰寫一篇適合591刊登的物件介紹。依序包含：短標題、物件基本資料、3～5項特色、預約看屋邀請。語氣專業親切，段落簡短，全文約350字。",
  facebook:
    "將本次提供的物件資料寫成Facebook售屋貼文。第一句從目標客群的居住需求切入，再呈現3個有資料支持的賣點，最後引導私訊預約。約250字，適量使用表情符號，避免整篇都是驚嘆號與促銷口號。",
  titles:
    "根據本次提供的物件資料，產出12個售屋標題，每個不超過18個中文字。分成『特色直述』『生活感受』『需求解決』三組。每個標題聚焦一個主要賣點，不使用沒有依據的最低價、唯一、秒殺等字眼。",
  audiences:
    "根據本次提供的物件資料，分別寫出首購族、換屋家庭、退休自住三種文案，每篇150字。先判斷物件有哪些已知條件能回應各客群需求；若資料不足以支持某種訴求，請指出，不要硬套。",
  lifestyle:
    "把本次提供的物件資料改寫成有生活畫面的售屋文，約250字。選用已確認的空間特色，描述可能的日常使用情境，讓讀者理解『這個特色對生活有什麼幫助』。假想情境不可寫成屋主真實故事，也不可增加不存在的設備或景觀。",
  video:
    "根據本次提供的物件資料與可拍攝畫面，製作30秒直式影片腳本。用表格列出秒數、畫面、運鏡、口白、字幕。前3秒突出主要特色，中段介紹3個重點，最後邀請預約；每句字幕不超過15字。",
  "brand-positioning":
    "根據本次提供的服務區域、年資、專長、個性、客群與真實服務案例，提出3個品牌定位方向。每個方向包含：一句話定位、主要服務對象、3項可證明的特色、適合的文字語氣。避免人人都能套用的空泛形容。",
  "self-introduction":
    "依據本次提供的個人經歷與服務特色，撰寫三種房仲自我介紹：社群簡介60字、Facebook置頂介紹250字、30秒口語自介。讓讀者知道服務區域、擅長解決的問題與聯絡方式。未提供的資歷、獎項與聯絡資料不得補造。",
  knowledge:
    "把本次提供的客戶常問問題與正確資料，寫成300字的房仲知識貼文。採用『客戶疑問→白話解釋→具體提醒→互動問題』結構，像有經驗的房仲向朋友說明。需要查證的內容另列，不要猜測。",
  "service-story":
    "根據本次提供的真實案例，包括客戶需求、遇到的困難、處理方式與最後結果，寫一篇350字的服務故事。重點呈現如何協助客戶判斷與解決問題，結尾分享一項心得。保護客戶隱私，不虛構對話，不加入未提供的成交金額與成效。",
  "local-expert":
    "根據本次提供的服務區域、實際走訪筆記與已確認資料，寫一篇在地生活觀察，包含生活特色、居住時要留意的地方，以及看屋時值得確認的問題。語氣自然、有觀察力，避免寫成觀光介紹或一味吹捧。",
  "brand-calendar":
    "根據本次提供的服務區域、主要客群與個人特色，規劃4週、每週3篇的社群內容，涵蓋專業知識、服務故事、在地生活與個人日常。以表格列出主題、開場句、需要準備的真實素材、互動問題；尚未提供的經歷只列為待補素材。",
  "manager-view":
    "將本次提供的帶人或處理案件真實經驗，寫成300字的主管觀點貼文。結構為『具體事件→我的處理→學到的事→給夥伴的鼓勵』。展現承擔、方法與同理心，避免說教及空泛勵志。",
  recruiting:
    "依據本次提供的團隊真實制度、培訓方式、工作日常與可提供資源，寫一篇面向指定對象（新人、轉職者或有經驗房仲）的招募貼文。清楚說明工作內容、團隊支持與適合特質，以自然邀請了解作結；不編造收入、福利或成功案例。",
};

const copyRoles: Record<string, string> = {
  video: "你是一位熟悉台灣房地產的房仲短影音企劃。",
  "brand-positioning": "你是一位熟悉台灣房仲業的個人品牌顧問。",
  "brand-calendar": "你是一位熟悉台灣房仲業的社群內容企劃。",
  "manager-view": "你是一位擅長整理管理經驗的房仲內容企劃。",
  recruiting: "你是一位熟悉台灣房仲業的招募文案企劃。",
};

const imageDirections: Record<string, string> = {
  standard:
    "物件照片占60%，以主標題及使用者已提供的總價、坪數格局、特色與聯絡資訊建立清楚閱讀層級；未提供的項目直接省略。",
  "fb-poster":
    "前兩秒能看見物件名稱、總價及最大特色；畫面明亮、專業、有朝氣，適合手機社群瀏覽。",
  sold:
    "以「賀成交」為主標，用彩帶或金色光點營造喜氣；成交與人員資訊僅採已提供資料。",
  "591-cover":
    "房屋照片為主，文字不超過畫面20%；只放短標題、總價、格局與一項核心賣點。",
  luxury:
    "使用深灰、象牙白與少量霧金，大面積主照片及大量留白，呈現低調精品雜誌質感。",
  "first-home":
    "採米白、淺木與柔和綠色，溫暖明亮、親切可信；避免暗示貸款一定核准。",
  family:
    "以生活空間升級為主題，突出房間數、收納、停車及便利性，風格成熟溫暖、不卡通化。",
  transit:
    "採簡潔都市感；只有使用者提供可核實的交通資料或圖像時，才可呈現交通資訊或圖示，並清楚區分已通車、施工中與規劃中建設。",
  school:
    "風格清新安心，以家庭客群為主；不得使用保證入學或永久學區等文字，加入學區查證提醒。",
  apartment:
    "突出室內實用空間與低公設優勢，不隱藏無電梯、樓層、屋齡或需整理等事實。",
  townhouse:
    "完整呈現建築立面，強調土地、空間與停車；不得拓寬道路、移除鄰房或增加庭院。",
  "shop-sale":
    "採紅黑白或深藍的商業視覺，突出面寬、臨路與使用空間；不得虛構人潮、錢潮或投報率。",
  "shop-rent":
    "以『出租』、月租與地點為最大資訊，入口和招牌位置不可被遮住，不保證生意或獲利。",
  farm: "使用綠色與大地色，清楚呈現分區、臨路、面寬與現況；不得增加道路、水電、建物或農舍。",
  "building-land":
    "採土地開發專業感，呈現基地資訊與分區；不得改變界址或把模擬興建視為確定結果。",
  factory:
    "使用深藍、灰與橘色的企業級視覺，突出坪數、樓高、電力、裝卸與使用分區。",
  "price-cut":
    "以醒目但不廉價的紅色標籤呈現價格調整，清楚列出原價、新價及調整日期。",
  exclusive:
    "突出專任委託、完整服務與專人負責，品牌標示醒目但不得遮住房屋主體。",
  "new-listing":
    "以「新物件開箱」或指定標題營造揭曉感，突出一項已核實的物件特色。",
  "personal-brand":
    "以物件為主；有提供人物原照時，人物占比不超過25%。",
};

const portraitDirections: Record<string, string> = {
  "business-suit":
    "換成合身專業西裝套裝。男性搭配長褲、素色襯衫與低調領帶；女性搭配俐落西裝外套、襯衫與剪裁合宜的裙裝或長褲。使用柔和棚拍光，呈現年輕、有精神且專業的形象。",
  "smart-casual":
    "換成俐落、有親和力的商務休閒造型。男性使用襯衫、針織上衣或休閒西裝外套；女性使用簡潔襯衫、針織上衣或柔和色外套。整體年輕、自然、可靠，不過度正式。",
  "resume-headshot":
    "製作履歷或證件用途的正式人像，正面或輕微側身、肩膀以上、服裝端正、表情自然有精神、光線均勻、背景乾淨。不得加入姓名、公司或裝飾文字。",
  "realtor-suit":
    "製作親切可信的房仲個人品牌照。穿著深藍色西裝套裝：男性搭配長褲、白襯衫與有質感的銀色領帶；女性搭配白色上衣與剪裁合宜的及膝短裙。西裝左胸配戴精緻金色金屬別章，別章以正確繁體中文黑體字清楚標示『太平洋房屋』，不得變形或改字。姿態自然自信，使用明亮專業的影棚或辦公空間。",
  "realtor-polo":
    "製作親切有活力的房仲個人品牌照。穿著合身亮紅色POLO衫，領口帶有清楚的白色條紋；左胸口袋上印有白色『太平洋房屋』LOGO，文字與圖樣必須清楚正確，不得變形、改字或換色。男性搭配卡其色長褲，女性搭配剪裁合宜的深色及膝短裙。姿態自然大方，呈現專業、年輕與容易親近的感覺。",
  executive:
    "製作沉穩可靠的高階主管形象照，使用深色高質感商務套裝、挺拔而自然的姿態、精準柔和的輪廓光，以及低彩度辦公室或影棚背景，呈現年輕、幹練與領導力。",
  "outdoor-lifestyle":
    "製作戶外陽光形象照，使用自然日光、柔和背景散景、乾淨休閒服裝與輕鬆有自信的姿態。未提供的地標、建築、器材或其他人物不得加入。",
  "formal-event":
    "換成正式禮服或會場造型。男性使用合身深色西裝或晚宴服；女性使用剪裁典雅、端莊不暴露的禮服或套裝。搭配柔和正式燈光與簡潔高雅的會場或影棚背景。",
};

const portraitSkinDirections: Record<string, string> = {
  不修飾: "保留原始膚況，只校正曝光、白平衡與整體色調；面貌仍依面貌選項處理。",
  自然美肌:
    "輕度改善氣色與膚質：均勻膚色、降低油光，淡化暫時性瑕疵與輕微細紋，保留真實皮膚紋理。臉型只依面貌選項處理。",
  美白好氣色:
    "自然美白並提亮氣色：將膚色均勻提亮約一至兩個色階，改善暗沉、蠟黃、膚色不均與疲態，使皮膚白皙透亮、紅潤有精神；避免死白、過曝、灰白或假面感，保留自然膚色層次與真實皮膚紋理。臉型只依面貌選項處理。",
  專業精緻美肌:
    "中度商業精修：明顯改善暗沉、膚色不均、黑眼圈、眼袋與細紋，整理眉型與儀容；保留自然皮膚紋理。臉型只依面貌選項處理。",
  高質感美肌:
    "高強度棚拍級膚質精修：顯著改善暗沉、眼袋、黑眼圈、毛孔與細紋，呈現細緻透亮、有質感的皮膚，仍保留少量真實紋理；面貌變化只依面貌選項處理。",
};

const portraitSkinSummaries: Record<string, string> = {
  不修飾: "只校正光線與色調",
  自然美肌: "輕度：改善氣色與小瑕疵",
  美白好氣色: "提亮：自然白皙、紅潤有精神",
  專業精緻美肌: "中度：商業膚質精修",
  高質感美肌: "明顯：棚拍級膚質精修；臉型由面貌決定",
};

const portraitFaceDirections: Record<string, string> = {
  自然原貌: "保留本人原有臉型、下顎與五官比例，只改善拍攝造成的輕微浮腫和疲態。",
  年輕有神: "改善眼周疲態與輕微鬆弛感，讓面貌更飽滿、有精神；不額外改變臉型或下顎。",
  立體有型: "透過光影與局部輪廓修飾，使眉眼、鼻樑和臉部層次更立體鮮明；不額外瘦臉或削窄下顎。",
  明顯瘦臉: "實際調整雙頰外輪廓：從顴骨下方到嘴角兩側收整雙頰，減少外凸與肉感。在相近角度比較時，雙頰視覺寬度應明顯縮窄；不要只靠打光、陰影或改變拍攝角度。保留下顎的原有寬度與自然弧度，下巴保持圓潤，不做V形尖下巴。",
  精緻V臉: "實際重塑下半臉外輪廓：收整兩側下顎角，讓左右下顎線由耳下往中央平順內收，接到較窄、微尖的下巴。正面或微側面都應清楚看出上寬下窄的V形；不要只收雙頰、打陰影或拉長下巴。保留原有眉眼、鼻形與嘴形，不換臉。",
};

const portraitLookDirections: Record<string, string> = {
  保留原本氣質:
    "維持本人原有氣質與年齡感，只提升精神、整潔度與拍攝質感；美肌和面貌仍依本次選項清楚完成。",
  年輕帥氣:
    "適用男性：整體視覺年齡自然年輕約5至8歲，明顯改善疲態與鬆弛感，讓眉眼有神、臉部輪廓俐落、儀容乾淨，呈現年輕、帥氣且有自信的形象。效果必須看得出來，但仍可辨認為本人。",
  年輕美麗:
    "適用女性：整體視覺年齡自然年輕約5至8歲，明顯改善疲態與鬆弛感，整理眉眼與自然妝感，使輪廓精緻、氣色明亮，呈現年輕、漂亮、有氣質或可愛的形象。效果必須看得出來，但仍可辨認為本人。",
  親切溫暖:
    "使用柔和眼神、自然笑容、明亮光線與放鬆姿態，呈現親切、溫暖、容易接近且有精神的形象。",
  自信幹練:
    "使用清楚有神的眼神、挺拔姿態、俐落造型與專業光線，呈現自信、幹練、可信任且具領導感的形象。",
};

const realisticPortraitStyle = "不使用Q版（寫實形象照）";
const portraitCharacterDirections: Record<string, string> = {
  [realisticPortraitStyle]: "維持寫實商業人像攝影效果。",
  "3D盲盒公仔風":
    "轉換成精緻3D盲盒收藏公仔，使用討喜的Q版頭身比例、細緻立體材質與柔和棚拍光；保留本人具辨識度的臉部特色、髮型、眼鏡與服裝重點。",
  "日系手繪插畫風（吉卜力／水彩治癒感）":
    "轉換成溫暖的日系手繪水彩插畫，線條柔和、色彩清新、帶紙張與筆觸質感；保留本人具辨識度的臉部特色、髮型、眼鏡與服裝重點。",
  "扁平向量貼圖風（LINE貼圖／商業吉祥物）":
    "轉換成清楚活潑的扁平向量Q版人物，使用簡潔輪廓、乾淨色塊與易辨識表情，適合LINE貼圖或商業吉祥物；保留本人具辨識度的臉部特色、髮型、眼鏡與服裝重點。",
};

const originalHairstyle = "保留原髮型，只整理髮絲";
const maleHairstyles = [
  "俐落側分短髮",
  "韓系自然短髮",
  "清爽平頭",
  "自然後梳髮型",
  "微捲紋理短髮",
] as const;
const femaleHairstyles = [
  "側分長捲髮",
  "中分長捲髮",
  "自然長直髮",
  "長髮髮尾微捲",
  "半紮長髮",
  "鎖骨層次髮",
  "鎖骨內彎髮",
  "中長微捲髮",
  "俐落短鮑伯",
  "蓬鬆層次短髮",
  "低馬尾",
  "優雅低盤髮",
] as const;
const portraitHairstyleDirections: Record<string, string> = {
  [originalHairstyle]: "保留原照片的髮型、長度與分線，只整理零亂髮絲和自然光澤。",
  俐落側分短髮: "整理為兩側清爽、頂部自然側分的短髮，線條俐落。",
  韓系自然短髮: "整理為兩側清爽、頂部輕微層次的韓系短髮，不刻意蓬高。",
  清爽平頭: "整理為長度均勻、乾淨整齊的短平頭。",
  自然後梳髮型: "將頭髮自然向後梳整，保留原有髮量與成熟質感。",
  微捲紋理短髮: "整理為帶輕微自然捲度與紋理的短髮，清爽有精神。",
  側分長捲髮: "頭髮自然放下，採側分與柔和大捲，呈現優雅氣質。",
  中分長捲髮: "頭髮自然放下，採中分與柔和大捲，呈現成熟大方的線條。",
  自然長直髮: "頭髮自然放下，整理為柔順有光澤的長直髮。",
  長髮髮尾微捲: "頭髮自然放下，上半部柔順，髮尾帶輕微自然弧度。",
  半紮長髮: "上半部頭髮自然收起，下半部放下，整齊且柔和。",
  鎖骨層次髮: "整理為及鎖骨長度、髮尾輕盈有層次的髮型。",
  鎖骨內彎髮: "整理為及鎖骨長度，髮尾自然向內彎的髮型。",
  中長微捲髮: "整理為肩下中長髮，加入輕柔自然的捲度。",
  俐落短鮑伯: "整理為髮尾整齊、輪廓清爽的短鮑伯髮型。",
  蓬鬆層次短髮: "整理為輕盈有層次的短髮，蓬鬆但不誇張。",
  低馬尾: "將頭髮整齊束成低馬尾，保留少量自然線條。",
  優雅低盤髮: "將頭髮整齊收成低盤髮，呈現端莊的正式造型。",
};

const portraitSmileDirections: Record<string, string> = {
  保留原表情: "維持原照片的表情與嘴型。",
  嘴角微笑: "嘴角輕微上揚，表情沉穩自然，眼神放鬆。",
  自然微笑: "呈現自然親切的微笑，眼神同步帶有笑意，不僵硬。",
  自信笑容: "呈現自信、有精神且專業的笑容，嘴型自然，姿態大方。",
  露牙笑: "呈現自然露牙笑，牙齒排列與嘴部比例合理，不使用過度潔白或假牙般效果。",
  開朗笑容: "呈現較明顯、開朗有感染力的笑容，保留本人嘴型與臉部特徵。",
  沉穩不笑: "嘴唇自然閉合，表情沉穩有精神，不嚴肅僵硬。",
};

const roomOptions: Record<string, string[]> = {
  修改角度: ["低角度微仰拍", "高角度俯拍"],
  調整光線: ["日式風", "現代風", "美式風"],
  清光雜物: [],
  生成家具: ["床組", "沙發", "茶几", "電視牆", "餐桌椅組", "廚具"],
};
const roomRules: Record<string, string> = {
  修改角度: "以原照為基準，模擬移動相機並生成一張所選新視角的示意圖。低角度降低機位微仰；高角度提高機位朝下；不得拉寬空間。新圖須有可辨識的透視變化，不只裁切或旋轉。若原照有未拍到的區域，縮小變換幅度或避開未知區域，不要求補拍，也不虛構結構。若只選修改角度，所有原有家具、家電及物件都維持原位。",
  調整光線: "均衡曝光、提亮暗部、保留高光細節，讓空間明亮柔和且清楚。依所選風格同時調整色調、飽和度與對比，不可只加亮。只做光線與色彩分級，不改變實際材質、裝潢或增設光源。",
  清光雜物: "先區分固定設備與可移動物品。清除所有可移動雜物及舊家具，例如桌椅、沙發、床架、活動層架、地毯和裝飾；不得殘留或補入替代品。保留固定櫃體、冷氣、衛浴與裝置；被遮住且無法辨識的結構不得猜測。若同時選生成家具，先清空，再只加入這次勾選的新家具。",
  生成家具: "先依原照辨認空間用途、出入口、門扇開啟方向、窗戶、現有設備和可用尺度，再為勾選項目重新設計尺寸、造型、朝向與位置，不照搬舊擺法或套固定樣板。依台灣住宅日常使用動線配置：客廳沙發朝向可用的電視面，茶几留通道；餐桌靠近廚房並保留拉椅空間；床頭優先靠實牆並保留通往衣櫃與房門的空間；廚具沿既有水電及工作面安排。只加入有勾選且適合現場的項目，不擋門窗、採光或走道；不適合就省略並說明。電視牆與廚具僅做配置示意，不拆改牆面、固定設備或管線。",
};
const greetingTypes = ["節日", "早安", "日安", "晚安", "生日"];
const initial: FormData = {
  greetingType: "",
  greetingFestival: "",
  greetingName: "",
  greetingPhone: "",
  greetingMessage: "",
  propertyData: "",
  contactName: "",
  phone: "",
  brand: "太平洋房屋",
  branch: "友成大湳加盟店",
  company: "日榮不動產股份有限公司",
  address: "桃園市八德區大智路73號",
  broker: "黃立鈞",
  license: "(99)桃市經字第001151號",
  size: "直式4:5（1080×1350，社群貼文）",
  customSize: "",
  style: "專業、溫馨、現代、清楚、可信任",
  colors: "紅",
  customColors: "",
  callToAction: "自動設計（依物件特色變化）",
  customCallToAction: "",
  photoAdjust: "自然明亮",
  portraitRetouch: "自然美肌",
  portraitGender: "依原照片與使用者描述",
  portraitFraming: "半身形象照",
  portraitBackground: "依所選情境自動設計",
  portraitSkin: "自然美肌",
  portraitFace: "自然原貌",
  portraitLook: "保留原本氣質",
  portraitHairstyle: originalHairstyle,
  portraitCharacterStyle: realisticPortraitStyle,
  portraitSmile: "自然微笑",
  fontStyle: "現代粗黑體",
};

const savedProfileKeys = [
  "contactName",
  "phone",
  "brand",
  "branch",
  "company",
  "address",
  "broker",
  "license",
] as const;
const profileStorageKey = "realty-ai-prompt-builder-profile-v1";

function joinPromptSections(...sections: Array<string | false | undefined>) {
  const seen = new Set<string>();
  return sections
    .filter((section): section is string => Boolean(section))
    .map((section) => section.trim())
    .filter((section) => {
      const key = section.replace(/\s+/g, " ");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join("\n\n");
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("copy");
  const [useCase, setUseCase] = useState("listing");
  const [data, setData] = useState<FormData>(initial);
  const isRoom = mode === "image" && useCase === "room-makeover";
  const [roomSelection, setRoomSelection] = useState<string[]>([]);
  const [roomDetails, setRoomDetails] = useState<Record<string, string[]>>({});
  const roomReady = roomSelection.length > 0 && (!roomSelection.includes("生成家具") || Boolean(roomDetails["生成家具"]?.length));
  const isGreeting = mode === "image" && ["festival-card", "greeting-card"].includes(useCase);
  const greetingType = data.greetingType || (useCase === "festival-card" ? "節日" : "早安");
  const [copied, setCopied] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const uses =
    mode === "copy" ? copyUses : mode === "image" ? imageUses : portraitUses;
  const setField = (key: string, value: string) =>
    setData((old) => ({ ...old, [key]: value }));
  const toggleStyle = (style: string) => {
    const selected = data.style
      .split("、")
      .map((item) => item.trim())
      .filter(Boolean);
    const next = selected.includes(style)
      ? selected.filter((item) => item !== style)
      : [...selected, style];
    setField("style", next.join("、"));
  };
  const changeMode = (value: string) => {
    const next = value as Mode;
    setMode(next);
    setUseCase(
      next === "copy"
        ? "listing"
        : next === "image"
          ? "standard"
          : "business-suit",
    );
  };
  const changePortraitGender = (value: string) => {
    setData((current) => ({
      ...current,
      portraitGender: value,
      portraitLook:
        value === "男性造型" &&
        ["保留原本氣質", "年輕美麗"].includes(current.portraitLook)
          ? "年輕帥氣"
          : value === "女性造型" &&
              ["保留原本氣質", "年輕帥氣"].includes(current.portraitLook)
            ? "年輕美麗"
            : current.portraitLook,
      portraitHairstyle:
        (value === "男性造型" && femaleHairstyles.includes(current.portraitHairstyle as typeof femaleHairstyles[number])) ||
        (value === "女性造型" && maleHairstyles.includes(current.portraitHairstyle as typeof maleHairstyles[number]))
          ? originalHairstyle
          : current.portraitHairstyle,
    }));
  };
  const changePortraitHairstyle = (value: string) => {
    setData((current) => ({
      ...current,
      portraitHairstyle: value,
      portraitLook: maleHairstyles.includes(value as typeof maleHairstyles[number]) &&
        ["保留原本氣質", "年輕美麗"].includes(current.portraitLook)
        ? "年輕帥氣"
        : femaleHairstyles.includes(value as typeof femaleHairstyles[number]) &&
            ["保留原本氣質", "年輕帥氣"].includes(current.portraitLook)
          ? "年輕美麗"
          : current.portraitLook,
      portraitGender: maleHairstyles.includes(value as typeof maleHairstyles[number])
        ? "男性造型"
        : femaleHairstyles.includes(value as typeof femaleHairstyles[number])
          ? "女性造型"
          : current.portraitGender,
    }));
  };
  const changePortraitLook = (value: string) => {
    setData((current) => ({
      ...current,
      portraitLook: value,
      portraitGender:
        value === "年輕帥氣"
          ? "男性造型"
          : value === "年輕美麗"
            ? "女性造型"
            : current.portraitGender,
      portraitHairstyle:
        (value === "年輕帥氣" &&
          femaleHairstyles.includes(
            current.portraitHairstyle as typeof femaleHairstyles[number],
          )) ||
        (value === "年輕美麗" &&
          maleHairstyles.includes(
            current.portraitHairstyle as typeof maleHairstyles[number],
          ))
          ? originalHairstyle
          : current.portraitHairstyle,
      portraitSkin:
        ["年輕帥氣", "年輕美麗"].includes(value) &&
        current.portraitSkin === "不修飾"
          ? "專業精緻美肌"
          : current.portraitSkin,
    }));
  };
  const hairstyleGroups =
    data.portraitGender === "男性造型"
      ? [
          { label: "男生髮型", options: maleHairstyles },
          { label: "女生髮型", options: femaleHairstyles },
        ]
      : [
          { label: "女生髮型", options: femaleHairstyles },
          { label: "男生髮型", options: maleHairstyles },
        ];

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(profileStorageKey);
      if (saved) setData((current) => ({ ...current, ...JSON.parse(saved) }));
    } catch {
      // Browser storage may be unavailable in private or restricted browsing modes.
    } finally {
      setProfileReady(true);
    }
  }, []);

  useEffect(() => {
    if (!profileReady) return;
    const profile = Object.fromEntries(
      savedProfileKeys.map((key) => [key, data[key]]),
    );
    try {
      window.localStorage.setItem(profileStorageKey, JSON.stringify(profile));
    } catch {
      // Keep the form usable even when browser storage is unavailable.
    }
  }, [data, profileReady]);

  const prompt = useMemo(() => {
    if (isRoom) {
      if (!roomReady) return "請選擇變裝項目；若選生成家具，請至少勾選一種家具。";
      return joinPromptSections(
        "請把我一併附上的原始室內照片作為唯一基準；若未附圖，先要求補圖，不生成替代空間。",
        "先辨識可見的牆面、門窗、梁柱、固定設備、走道、地板與消失點，再按所選項目編修。看不到或無法判定的區域不猜測。",
        "【保留原始空間】任何選項均不得移動、增減或替換原有固定家具、固定家電與設備；保留原始格局、牆面結構、門窗位置和空間比例。未選修改角度時，維持原相機視角與透視。",
        "【複選執行順序】只執行勾選項目，依序確認視角、清除舊物、配置新家具、統一光線，最後加註標示。保留真實結構優先於換角度或家具配置；單純調光不改動物件。清空與布置同選時，清空只針對原照的可移動舊物，不移除這次新放的家具。",
        "【本次變裝】\n" + Object.keys(roomOptions).filter((label) => roomSelection.includes(label)).map((label) => {
          const choices = roomDetails[label] ?? roomOptions[label].slice(0, 1);
          const lightGrade = label === "調整光線" ? ({
            日式風: "偏暖的米白與淡木色，低飽和、柔和低對比，陰影輕淡但保留層次。",
            現代風: "中性微冷的灰白色調，低至中等飽和，白色乾淨、灰階清楚，維持適中對比，避免泛藍。",
            美式風: "暖奶油與琥珀色調，中等飽和，木色與暖色較濃郁；加深中間調對比，陰影保留細節，不整張偏黃。",
          } as Record<string, string>)[choices[0]] ?? "" : "";
          return label + "：" + (choices.length ? choices.join("、") + "。" : "") + roomRules[label] + lightGrade;
        }).join("\n"),
        roomSelection.includes("清光雜物") &&
          "【加交清空前後比較圖】左右等大並排：左欄直接放原照，標示「AI清空前照片」；右欄放清空後畫面（尚未配置新家具），標示「清空後照片」。下方逐字標示「此為AI清空生成比較圖,請以現況為準」。",
        roomSelection.includes("生成家具") &&
          "【加交家具前後比較圖】左右等大並排：左欄直接放原照，標示「AI生成家具前照片」；右欄放配置完成的畫面，標示「AI生成家具後照片」。下方逐字標示「此為AI家具生成比較圖,請以現況為準」。",
        "另交所選變裝的單張成品。比較圖的變裝前欄須直接使用未修改的原照，不得以 AI 重畫；變裝後欄沿用原照視角和比例以便比對，即使單張成品另選了新視角。前後標籤使用不同鮮明色底，底部警語用小字、彩色高對比且清晰易讀，不遮擋照片。單張變裝成品角落標示「AI生成圖示僅供參考」。",
      );
    }
    const title = uses.find(([id]) => id === useCase)?.[1] ?? "";
    const direction =
      mode === "copy"
        ? copyDirections[useCase]
        : mode === "image"
          ? imageDirections[useCase]
          : portraitDirections[useCase];
    const property =
      data.propertyData.trim() ||
      "（尚未提供物件資料；請先要求使用者補充，不得自行填寫。）";
    const copyData =
      data.propertyData.trim() ||
      "（尚未提供本次文案所需資料；請先列出需要補充的資料，不得自行填寫。）";
    if (mode === "portrait") {
      const portraitNotes =
        data.propertyData.trim() || "無其他需求，依所選情境自然處理。";
      const skinDirection =
        portraitSkinDirections[data.portraitSkin] ||
        portraitSkinDirections["自然美肌"];
      const faceDirection =
        portraitFaceDirections[data.portraitFace] ||
        portraitFaceDirections["自然原貌"];
      const lookDirection =
        portraitLookDirections[data.portraitLook] ||
        portraitLookDirections["保留原本氣質"];
      const characterDirection =
        portraitCharacterDirections[data.portraitCharacterStyle] ||
        portraitCharacterDirections[realisticPortraitStyle];
      const hairstyleDirection =
        portraitHairstyleDirections[data.portraitHairstyle] ||
        portraitHairstyleDirections[originalHairstyle];
      const hairstyleRule =
        data.portraitHairstyle === originalHairstyle
          ? hairstyleDirection
          : `將髮型明確改成「${data.portraitHairstyle}」：${hairstyleDirection}完成後必須一眼看得出髮型已改變，不得只整理髮絲。`;
      const smileDirection =
        portraitSmileDirections[data.portraitSmile] ||
        portraitSmileDirections["自然微笑"];
      return joinPromptSections(
        "你是一位專業人像攝影師、造型師、人像修圖師與角色設計師。",
        `請使用本次上傳的本人照片製作「${title}」。未上傳清晰本人照片時先要求補充，不得生成替代人物。`,
        `【情境與構圖】\n${direction}\n性別造型：${data.portraitGender}\n構圖：${data.portraitFraming}\n背景：${data.portraitBackground}`,
        `【人物修飾】\n美肌：${skinDirection}\n面貌：${faceDirection}\n氣質：${lookDirection}\n表情：${smileDirection}\n髮型：${hairstyleRule}`,
        data.portraitCharacterStyle !== realisticPortraitStyle &&
          `【Q版人物風格】\n${characterDirection}\n服裝、氣質、表情、髮型及面貌修飾仍依上述選項呈現；以所選Q版媒材表現，不要求保留寫實皮膚紋理。`,
        `【執行原則】\n- 本人照片是人物依據，成品仍須認得是同一人，但不得因保守而讓選定的年輕化、美化、面貌或髮型看不出改變。\n- 選「年輕帥氣」時男性必須明顯更年輕、帥氣；選「年輕美麗」時女性必須明顯更年輕、漂亮且可帶自然可愛感。\n- 只執行本次選定的設定，不疊加未選項目。\n- 除情境明確要求的服裝、太平洋房屋別章或服裝LOGO外，不加入未提供的人物、姓名、電話、QR Code、地標、Logo或其他文字。`,
        `【其他需求】\n${portraitNotes}`,
        "【輸出檢查】確認選定效果清楚可見、人物仍可辨認，且沒有互相抵觸、塑膠肌或未提供元素。",
      );
    }
    const resolvedSize =
      data.size === "自訂尺寸"
        ? data.customSize.trim() || "自訂尺寸（待輸入）"
        : data.size || "直式4:5（1080×1350）";
    const resolvedColors =
      data.colors === "自訂"
        ? data.customColors.trim() || "自訂配色（待輸入）"
        : data.colors || "依物件照片與品牌識別協調配色";
    const resolvedCallToAction =
      data.callToAction === "自訂"
        ? data.customCallToAction.trim() || "不放行動標語"
        : data.callToAction === "自動設計（依物件特色變化）"
          ? "根據已提供的物件事實新寫一句簡短、不誇大的標語，不得取用、改寫或仿寫物件資料內的標語"
          : `只能使用「${data.callToAction}」這1句行動標語；若與物件資料或法規限制衝突則省略`;
    const sourceRules = `【素材與查核】\n只採本次提供且可核實的資料；不得搜尋或補造地址、電話、價格、坪數、用途、證號、交通、學區、建設、投報率或其他事實，也不得保證結果。聯絡及經紀業資料照原文；未提供 Logo 原圖就不放。刊登前依權狀、謄本、使用執照、主管機關公告與個案事實人工查核。`;

    if (mode === "copy") {
      const copyCommonRules = `【共同設定】\n全文使用台灣慣用繁體中文，只依據本次提供的資料撰寫。不得自行補造價格、坪數、交通時間、學區、建設、屋況、成交紀錄或客戶評價。缺少的重要資料另列提醒，不放進對外文案。文字自然、具體，少用空泛形容，每篇只保留一個主要行動呼籲。`;
      return joinPromptSections(
        copyRoles[useCase] ||
          "你是一位熟悉台灣房地產、廣告實務與繁體中文的房仲行銷文案企劃。",
        `請依照以下資料製作「${title}」。`,
        `【本次任務】\n${direction}`,
        `【本次提供資料】\n${copyData}`,
        copyCommonRules,
      );
    }

    const imageSpec = `【本次設計設定】\n尺寸比例：${resolvedSize}\n視覺風格：${data.style || "專業、現代、清楚、可信任"}\n品牌色：${resolvedColors}\n行動標語：${resolvedCallToAction}\n物件照片微調：${data.photoAdjust}\n人物照片修飾：${data.portraitRetouch}\n字體：${data.fontStyle}`;
    const imageRules = `【製圖限制】\n物件、人物、地圖、捷運圖、地標與周邊景物只可用對應的實際附件；缺哪類就省略哪類，不得生成、重畫、用示意圖替代或預留位置。沒有照片時只用純色、抽象裝飾及已核實文字。物件照只按設定微調曝光與色彩，不改建築、格局、比例、固定設施、屋況、景觀及周邊。人物風格僅可套用在已上傳的人像；選「無人物照片」則省略人物。\n物件資料內的標語一律不採用；只按上方行動標語設定放一句，不重複、不混入其他標語；選定或自訂的標語若與事實或法規衝突就省略。`;
    const qrCodeRules = `【QR Code】有原圖才預留安全區，生成後以獨立圖層貼原圖；只可等比例縮放與定位，禁止重畫、裁切、旋轉、變形、換色、濾鏡、壓縮、遮蓋或改留白。交付前實掃比對原碼；無法驗證就不交付。無原圖就省略。`;

    if (isGreeting) {
      const cardFields = [
        ["節日名稱", greetingType === "節日" ? data.greetingFestival : ""],
        ["姓名", data.greetingName],
        ["電話", data.greetingPhone],
        ["祝福語", data.greetingMessage],
      ].filter(([, value]) => value.trim()).map(([label, value]) => `${label}：${value.trim()}`);
      return joinPromptSections(
        `製作「${title}」，類型：${greetingType}。使用台灣繁體中文，依問候類型與祝福語安排主標、配色及抽象裝飾，文字清楚易讀。`,
        `尺寸：${resolvedSize}\n風格：${data.style}\n配色：${resolvedColors}\n字體：${data.fontStyle}\n人物照片修飾：${data.portraitRetouch}`,
        cardFields.length > 0 && cardFields.join("\n"),
        "姓名、電話與祝福語照原文排版，未填就省略；不自行指定節日名稱。不帶入物件資料或銷售標語。只使用實際提供的照片，不生成替代人物、地圖、地標或物件；沒有照片時只用色塊、抽象裝飾及文字。人物修飾只套用於提供的人像；若選無人物照片則省略人物。",
        qrCodeRules,
      );
    }
    return joinPromptSections(
      "你是一位具有15年以上經驗、熟悉台灣房地產廣告的專業平面設計總監。",
      `請依照以下資料製作「${title}」。`,
      `【本次任務】\n${direction}`,
      imageSpec,
      `【物件資料】\n${property}`,
      sourceRules,
      imageRules,
      qrCodeRules,
    );
  }, [mode, useCase, data, uses, isGreeting, greetingType, isRoom, roomReady, roomSelection, roomDetails]);

  async function copyPrompt() {
    if (isRoom && !roomReady) return;
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function resetCurrentWork() {
    setRoomDetails({});
    setRoomSelection([]);
    setData((current) => ({
      ...initial,
      ...Object.fromEntries(
        savedProfileKeys.map((key) => [key, current[key]]),
      ),
    }));
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(145deg,#ef0000_0%,#cf0000_52%,#a90000_100%)] text-white">
      <header className="site-header border-b-4 border-[#ffd633] bg-[#111111] px-4 py-4 md:px-8">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#e00000] text-[#ffd633] sm:size-11">
              <Building2 />
            </span>
            <div className="min-w-0">
              <h1 className="brand-title truncate text-base font-black tracking-tight sm:text-lg md:text-xl">
                房仲 AI 提示詞產生器
              </h1>
              <p className="brand-subtitle truncate text-[11px] text-[#ffd633] sm:text-xs">
                太平洋房屋 友成幸福團隊
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <div className="hidden items-center gap-2 rounded-full border border-[#ffd633]/40 bg-[#ffd633]/10 px-3 py-1.5 text-[11px] font-semibold text-white md:flex">
              <ShieldCheck className="size-3.5 text-[#ffd633]" />
              資料只在你的瀏覽器中組合
            </div>
            <p className="max-w-[120px] text-right text-[8px] font-semibold leading-tight tracking-tight text-[#fff4c2] sm:max-w-none sm:text-[9px]">
              <span className="block sm:inline">2026@All Rights</span>{" "}
              <span className="block sm:inline">
                Reserved by <span className="whitespace-nowrap">黃立鈞</span>
              </span>
            </p>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1480px] px-4 py-6 md:px-8 md:py-9">
        <section className="hero-intro mb-7 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="hero-kicker mb-2 flex items-center gap-2 text-sm font-bold text-[#ffd633]">
              <Sparkles className="size-4" />
              四個步驟完成可直接使用的提示詞
            </p>
            <h2 className="hero-title max-w-4xl text-3xl font-black leading-tight tracking-[-0.035em] text-white md:text-5xl">
              選用途、填資料，
              <br className="hidden sm:block" />
              讓好物件說對的話。
            </h2>
          </div>
          <p className="hero-desc max-w-md text-sm leading-7 text-white/85">
            內建文案與圖像海報情境，自動加入台灣繁體中文、經紀業資料及不實廣告防呆規則。
          </p>
        </section>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.04fr)_minmax(420px,.96fr)]">
          <section className="builder-panel rounded-[28px] border-4 border-[#ffd633] bg-white p-5 text-[#171717] shadow-[0_22px_70px_rgba(50,0,0,.35)] md:p-7">
            <div className="step-one-heading mb-7 flex items-center gap-3">
              <span className="step">1</span>
              <div>
                <h3 className="font-black text-[#171717]">
                  選擇生成類型與用途
                </h3>
                <p className="text-xs text-[#5f5f5f]">
                  用途會決定提示詞的角色、格式與設計重點
                </p>
              </div>
            </div>
            <Tabs value={mode} onValueChange={changeMode} className="mode-tabs mb-8">
              <TabsList className="mode-tabs-list grid h-auto w-full grid-cols-1 gap-3 rounded-2xl bg-transparent p-0 sm:grid-cols-3">
                <TabsTrigger
                  value="copy"
                  className="mode-trigger group h-16 min-h-16 items-center justify-start rounded-2xl border-2 border-black/15 bg-[#f7f7f7] px-4 py-2 text-left shadow-none transition-all hover:border-[#e00000] hover:bg-[#fff7d6] data-[state=active]:border-[#111111] data-[state=active]:bg-[#e00000] data-[state=active]:shadow-[0_0_0_3px_#ffd633,0_10px_24px_rgba(0,0,0,.18)]"
                >
                  <span className="mode-icon grid size-9 shrink-0 place-items-center rounded-xl bg-[#111111] text-[#ffd633] group-data-[state=active]:bg-[#ffd633] group-data-[state=active]:text-[#111111]">
                    <FileText className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <strong className="mode-label text-lg text-[#171717] group-data-[state=active]:text-white">
                        生成文案
                      </strong>
                      {mode === "copy" && (
                        <span className="grid size-5 place-items-center rounded-full bg-[#ffd633] text-[#111111]">
                          <Check className="size-3.5" />
                        </span>
                      )}
                    </span>
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="image"
                  className="mode-trigger group h-16 min-h-16 items-center justify-start rounded-2xl border-2 border-black/15 bg-[#f7f7f7] px-4 py-2 text-left shadow-none transition-all hover:border-[#e00000] hover:bg-[#fff7d6] data-[state=active]:border-[#111111] data-[state=active]:bg-[#e00000] data-[state=active]:shadow-[0_0_0_3px_#ffd633,0_10px_24px_rgba(0,0,0,.18)]"
                >
                  <span className="mode-icon grid size-9 shrink-0 place-items-center rounded-xl bg-[#111111] text-[#ffd633] group-data-[state=active]:bg-[#ffd633] group-data-[state=active]:text-[#111111]">
                    <ImageIcon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <strong className="mode-label text-lg text-[#171717] group-data-[state=active]:text-white">
                        生成圖像
                      </strong>
                      {mode === "image" && (
                        <span className="grid size-5 place-items-center rounded-full bg-[#ffd633] text-[#111111]">
                          <Check className="size-3.5" />
                        </span>
                      )}
                    </span>
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="portrait"
                  className="mode-trigger group h-16 min-h-16 items-center justify-start rounded-2xl border-2 border-black/15 bg-[#f7f7f7] px-4 py-2 text-left shadow-none transition-all hover:border-[#e00000] hover:bg-[#fff7d6] data-[state=active]:border-[#111111] data-[state=active]:bg-[#e00000] data-[state=active]:shadow-[0_0_0_3px_#ffd633,0_10px_24px_rgba(0,0,0,.18)]"
                >
                  <span className="mode-icon grid size-9 shrink-0 place-items-center rounded-xl bg-[#111111] text-[#ffd633] group-data-[state=active]:bg-[#ffd633] group-data-[state=active]:text-[#111111]">
                    <UserRound className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <strong className="mode-label text-lg text-[#171717] group-data-[state=active]:text-white">
                        修改人像
                      </strong>
                      {mode === "portrait" && (
                        <span className="grid size-5 place-items-center rounded-full bg-[#ffd633] text-[#111111]">
                          <Check className="size-3.5" />
                        </span>
                      )}
                    </span>
                  </span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="usecase-heading mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-black text-[#171717]">
                  {mode === "copy"
                    ? "選擇文案情境／使用用途"
                    : mode === "image"
                      ? "選擇圖像情境／使用用途"
                      : "選擇人像修改情境／使用用途"}
                </p>
                <p className="usecase-count mt-1 text-xs text-[#666666]">
                  目前共有 {uses.length} 種，選擇一項即可套用
                </p>
              </div>
              <span className="usecase-selected shrink-0 rounded-full bg-[#ffd633] px-2.5 py-1 text-[10px] font-bold text-[#171717]">
                已選：{uses.find(([id]) => id === useCase)?.[1]}
              </span>
            </div>
            <label className="block sm:hidden">
              <span className="sr-only">情境選項</span>
              <select value={useCase} onChange={(event) => setUseCase(event.target.value)} className="h-11 w-full rounded-xl border-2 border-black/15 bg-white px-3 text-base text-[#171717]">
                {uses.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <div className="hidden max-h-52 grid-cols-3 gap-1.5 overflow-y-auto rounded-2xl border-2 border-black/10 bg-[#f2f2f2] p-2 sm:grid">
              {uses.map(([id, name], index) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setUseCase(id)}
                  aria-pressed={useCase === id}
                  className={`flex min-h-9 items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11px] font-bold leading-4 transition sm:text-xs ${useCase === id ? "border-[#111111] bg-[#e00000] text-white shadow-[0_0_0_2px_#ffd633,0_6px_16px_rgba(0,0,0,.16)]" : "border-black/10 bg-white text-[#292929] hover:border-[#e00000] hover:bg-[#fff7d6]"}`}
                >
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-md text-[9px] ${useCase === id ? "bg-[#ffd633] text-[#111111]" : "bg-[#eeeeee] text-[#666666]"}`}
                  >
                    {useCase === id ? <Check className="size-3" /> : index + 1}
                  </span>
                  <span>{name}</span>
                </button>
              ))}
            </div>
            <div className="my-8 h-px bg-black/10" />
            <div className="mb-6 flex items-center gap-3">
              <span className="step">2</span>
              <div>
                <h3 className="font-black text-[#171717]">
                  {mode === "portrait"
                    ? "輸入人像修改需求"
                    : mode === "copy"
                      ? "輸入本次文案資料"
                      : "貼上物件資料"}
                </h3>
                <p className="text-xs text-[#666666]">
                  {mode === "portrait"
                    ? "使用提示詞時，請一併上傳清晰的本人照片"
                    : mode === "copy"
                      ? "貼上這次文案需要的物件、個人品牌、案例或團隊資料"
                      : "直接貼上公司系統產生的完整物件資料即可"}
                </p>
              </div>
            </div>
            <div className="block">
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="source-data" className="field-label mb-0">
                  {mode === "portrait"
                    ? "其他修改需求"
                    : mode === "copy"
                      ? "本次提供資料"
                      : "物件資料"}
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!data.propertyData}
                  onClick={() => setField("propertyData", "")}
                  className="h-8 shrink-0 rounded-lg border-[#e00000] bg-white px-3 text-xs font-bold text-[#c90000] hover:bg-[#fff1f1] hover:text-[#a90000] disabled:border-black/10 disabled:text-[#999999]"
                >
                  <RotateCcw className="size-3.5" />
                  清除資料
                </Button>
              </div>
              <div className="mb-3 rounded-xl border-2 border-[#111111] bg-[#ffd633] px-4 py-3 text-center text-base font-black leading-6 text-[#d90000] shadow-[0_4px_0_#111111] sm:text-lg">
                {mode === "portrait"
                  ? "請務必在使用提示詞時上傳清晰本人照片"
                  : mode === "copy"
                    ? "請只輸入本次要使用的真實資料"
                    : "請一定要在此輸入經紀業及經紀人"}
              </div>
              <Textarea
                id="source-data"
                value={data.propertyData}
                onChange={(e) => setField("propertyData", e.target.value)}
                placeholder={
                  mode === "portrait"
                    ? "可補充服裝顏色、希望保留的配件、背景、姿勢或用途。\n例如：保留銀色細框眼鏡、深藍色西裝、白襯衫、銀色領帶，作為房仲名片形象照。"
                    : mode === "copy"
                      ? "請貼上本次文案需要的真實資料。\n物件文案可提供物件基本資料、特色與可拍攝畫面；個人品牌文案可提供服務區域、年資、專長、客群、真實案例或團隊制度。"
                    : "請在這裡貼上完整物件資料，並包含經紀業及經紀人資料。\n例如：物件名稱、地點、總價、坪數、格局、樓層、屋齡、車位、特色、生活機能、交通條件及應揭露事項等。"
                }
                className="h-32 min-h-32 rounded-2xl border-2 border-black/15 bg-white p-4 leading-7 text-[#171717] placeholder:text-xs placeholder:leading-5 placeholder:text-[#777777] sm:h-auto sm:min-h-72 sm:placeholder:text-sm sm:placeholder:leading-7 md:min-h-80"
              />
            </div>
            <div className="flex flex-col">
              {isRoom && (
                <section className="order-1 mt-4 space-y-4 rounded-2xl border-2 border-black/10 bg-[#fffdf5] p-5">
                  <h3 className="font-black">房屋空間變裝</h3>
                  <p className="text-sm">複製提示詞後，請在影像 AI 一併附上室內原照。</p>
                  <fieldset className="grid gap-3 sm:grid-cols-2">
                    <legend className="mb-2 font-bold">變裝選項（可複選）</legend>
                    {Object.entries(roomOptions).map(([label, options]) => (
                      <div key={label} className="rounded-xl border bg-white p-3">
                        <label>
                        <input type="checkbox" className="mr-2" checked={roomSelection.includes(label)} onChange={(event) => {
                          const checked = event.target.checked;
                          setRoomSelection((current) => checked ? [...current, label] : current.filter((item) => item !== label));
                        }} />
                        <strong>{label}</strong>
                        </label>
                        {roomSelection.includes(label) && options.length > 0 && (label === "生成家具" ? (
                          <fieldset className="mt-2 flex flex-wrap gap-2">
                            <legend>家具（可複選）</legend>
                            {options.map((item) => (
                              <label key={item} className="rounded border p-1">
                                <input type="checkbox" className="mr-1" checked={roomDetails[label]?.includes(item) ?? false} onChange={(event) => {
                                  const checked = event.target.checked;
                                  setRoomDetails((old) => ({ ...old, [label]: checked ? [...(old[label] ?? []), item] : (old[label] ?? []).filter((value) => value !== item) }));
                                }} />{item}
                              </label>
                            ))}
                          </fieldset>
                        ) : (
                          <select aria-label={label === "修改角度" ? "拍攝視角" : "光線風格"} className="mt-2 w-full rounded border bg-white p-2" value={roomDetails[label]?.[0] ?? options[0]} onChange={(event) => setRoomDetails((old) => ({ ...old, [label]: [event.target.value] }))}>
                            {options.map((item) => <option key={item}>{item}</option>)}
                          </select>
                        ))}
                        <p className="mt-1 text-sm">{({
                          修改角度: "依原照換視角，格局不變。",
                          調整光線: "均勻提亮，依風格調色。",
                          清光雜物: "移除可移動物品，保留固定設備。",
                          生成家具: "依格局配置，不擋門窗與走道。",
                        } as Record<string, string>)[label]}</p>
                      </div>
                    ))}
                  </fieldset>
                </section>
              )}
              {mode === "image" && !isRoom && (
                <section
                  className="order-1 mt-4 rounded-2xl border-2 border-black/10 bg-[#fffdf5] p-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="step">3</span>
                    <div>
                      <h3 className="font-black text-[#171717]">圖像輸出規格</h3>
                      <p className="text-xs text-[#666666]">設定尺寸、風格、配色與照片調整方式</p>
                    </div>
                  </div>
                  {isGreeting && (
                    <div className="mt-5 grid gap-4 md:grid-cols-3">
                      <label>
                        <span className="field-label">問候類型</span>
                        <select className="h-11 w-full rounded-xl border bg-white px-3" value={greetingType} onChange={(e) => setField("greetingType", e.target.value)}>
                          {greetingTypes.map((item) => <option key={item}>{item}</option>)}
                        </select>
                      </label>
                      {greetingType === "節日" && (
                        <label>
                          <span className="field-label">節日名稱</span>
                          <Input value={data.greetingFestival} onChange={(e) => setField("greetingFestival", e.target.value)} placeholder="例如：中秋節（選填）" />
                        </label>
                      )}
                      <label>
                        <span className="field-label">姓名（選填）</span>
                        <Input value={data.greetingName} onChange={(e) => setField("greetingName", e.target.value)} />
                      </label>
                      <label>
                        <span className="field-label">電話（選填）</span>
                        <Input type="tel" value={data.greetingPhone} onChange={(e) => setField("greetingPhone", e.target.value)} />
                      </label>
                      <label className="md:col-span-3">
                        <span className="field-label">祝福語（選填）</span>
                        <Input value={data.greetingMessage} onChange={(e) => setField("greetingMessage", e.target.value)} placeholder="例如：祝您平安順心，每天都有好心情！" />
                      </label>
                    </div>
                  )}
                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    <label>
                      <span className="field-label">尺寸比例</span>
                      <Select
                        value={data.size}
                        onValueChange={(value) => setField("size", value)}
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[
                            "正方形1:1（1080×1080，社群貼文）",
                            "直式4:5（1080×1350，社群貼文）",
                            "直式3:4（900×1200，一般海報）",
                            "直式9:16（1080×1920，限動／短影音封面）",
                            "橫式16:9（1920×1080，簡報／影片封面）",
                            "橫式3:2（1500×1000，網站圖片）",
                            "橫式4:3（1600×1200，一般橫式海報）",
                            "橫式2:1（1600×800，網站橫幅／社群廣告）",
                            "自訂尺寸",
                          ].map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {data.size === "自訂尺寸" && (
                        <Input
                          value={data.customSize}
                          onChange={(e) =>
                            setField("customSize", e.target.value)
                          }
                          placeholder="例：寬600×高120cm，直式"
                          className="mt-2 border-black/15 bg-white text-[#171717]"
                        />
                      )}
                    </label>
                    <div>
                      <span className="field-label">視覺風格</span>
                      <details className="multi-select relative">
                        <summary className="flex h-11 cursor-pointer items-center justify-between rounded-xl border border-black/15 bg-white px-3 text-sm text-[#171717]">
                          <span className="truncate">
                            {data.style || "請選擇視覺風格"}
                          </span>
                        </summary>
                        <div className="absolute left-0 right-0 z-30 mt-1 grid gap-1 rounded-xl border border-black/15 bg-white p-2 shadow-xl">
                          {visualStyleOptions.map((item) => {
                            const selected = data.style
                              .split("、")
                              .includes(item);
                            return (
                              <button
                                key={item}
                                type="button"
                                onClick={() => toggleStyle(item)}
                                className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${selected ? "bg-[#fff3a6] font-bold text-[#171717]" : "text-[#454545] hover:bg-[#f3f3f3]"}`}
                              >
                                <span className={`grid size-5 place-items-center rounded border ${selected ? "border-[#e00000] bg-[#e00000] text-white" : "border-black/20 bg-white"}`}>
                                  {selected && <Check className="size-3.5" />}
                                </span>
                                {item}
                              </button>
                            );
                          })}
                        </div>
                      </details>
                      <p className="mt-1.5 text-[11px] text-[#666666]">
                        可複選，再次點選即可取消
                      </p>
                    </div>
                    <div>
                      <span className="field-label">品牌配色</span>
                      <Select
                        value={data.colors}
                        onValueChange={(value) => setField("colors", value)}
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {colorOptions.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {data.colors === "自訂" && (
                        <Input
                          value={data.customColors}
                          onChange={(e) =>
                            setField("customColors", e.target.value)
                          }
                          placeholder="請輸入自訂配色"
                          className="mt-2 border-black/15 bg-white text-[#171717]"
                        />
                      )}
                    </div>
                    <div>
                      <span className="field-label">行動標語</span>
                      <Select
                        value={data.callToAction}
                        onValueChange={(value) =>
                          setField("callToAction", value)
                        }
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {callToActionOptions.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {data.callToAction === "自訂" && (
                        <Input
                          value={data.customCallToAction}
                          onChange={(e) =>
                            setField("customCallToAction", e.target.value)
                          }
                          placeholder="請輸入自訂行動標語；留白即不放"
                          className="mt-2 border-black/15 bg-white text-[#171717]"
                        />
                      )}
                    </div>
                    <label>
                      <span className="field-label">物件照片微調</span>
                      <Select
                        value={data.photoAdjust}
                        onValueChange={(value) =>
                          setField("photoAdjust", value)
                        }
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[
                            "不調整",
                            "自然明亮",
                            "明亮清透",
                            "溫暖柔和",
                            "冷調現代",
                            "鮮明飽和",
                          ].map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                    <label>
                      <span className="field-label">人物照片修飾</span>
                      <Select
                        value={data.portraitRetouch}
                        onValueChange={(value) =>
                          setField("portraitRetouch", value)
                        }
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[
                            "無人物照片",
                            "不修飾",
                            "自然美肌",
                            "專業形象修飾",
                            "Q版3D盲盒公仔風格",
                            "Q版日系手繪插畫風",
                            "美式與經典卡通風（大頭小身）",
                          ].map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                    <label>
                      <span className="field-label">海報字體風格</span>
                      <Select
                        value={data.fontStyle}
                        onValueChange={(value) => setField("fontStyle", value)}
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[
                            "現代粗黑體",
                            "清新圓體",
                            "典雅明體",
                            "溫度手寫風",
                            "精品襯線風",
                            "幾何科技字體",
                            "強烈廣告標題字",
                          ].map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                  </div>
                </section>
              )}
              {mode === "portrait" && (
                <section className="order-1 mt-4 rounded-2xl border-2 border-black/10 bg-[#fffdf5] p-5">
                  <div className="flex items-center gap-3">
                    <span className="step">3</span>
                    <div>
                      <h3 className="font-black text-[#171717]">人像修改規格</h3>
                      <p className="text-xs text-[#666666]">
                        設定美肌、面貌、氣質、髮型、Q版風格、笑容、造型、構圖與背景
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    <label>
                      <span className="field-label">性別造型</span>
                      <Select
                        value={data.portraitGender}
                        onValueChange={changePortraitGender}
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[
                            "依原照片與使用者描述",
                            "男性造型",
                            "女性造型",
                          ].map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                    <label>
                      <span className="field-label">構圖範圍</span>
                      <Select
                        value={data.portraitFraming}
                        onValueChange={(value) =>
                          setField("portraitFraming", value)
                        }
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {["大頭照", "半身形象照", "四分之三身", "全身形象照"].map(
                            (item) => (
                              <SelectItem key={item} value={item}>
                                {item}
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                    </label>
                    <label>
                      <span className="field-label">背景方式</span>
                      <Select
                        value={data.portraitBackground}
                        onValueChange={(value) =>
                          setField("portraitBackground", value)
                        }
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[
                            "依所選情境自動設計",
                            "保留原照片背景",
                            "純色攝影棚背景",
                            "簡潔辦公空間",
                            "自然戶外散景",
                          ].map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                    <label>
                      <span className="field-label">美肌效果</span>
                      <Select
                        value={data.portraitSkin}
                        onValueChange={(value) =>
                          setField("portraitSkin", value)
                        }
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[
                            "不修飾",
                            "自然美肌",
                            "美白好氣色",
                            "專業精緻美肌",
                            "高質感美肌",
                          ].map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="mt-1.5 text-[11px] text-[#666666]">
                        {portraitSkinSummaries[data.portraitSkin]}
                      </p>
                    </label>
                    <label>
                      <span className="field-label">面貌風格</span>
                      <Select
                        value={data.portraitFace || "自然原貌"}
                        onValueChange={(value) => setField("portraitFace", value)}
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.keys(portraitFaceDirections).map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="mt-1.5 text-[11px] text-[#666666]">
                        {data.portraitFace === "明顯瘦臉"
                          ? "雙頰明顯收窄，保留下顎與圓弧下巴"
                          : data.portraitFace === "精緻V臉"
                            ? "下顎線由兩側收攏，形成微尖V形下巴"
                            : "一次只選一種面貌效果"}
                      </p>
                    </label>
                    <label>
                      <span className="field-label">形象氣質</span>
                      <Select
                        value={data.portraitLook}
                        onValueChange={changePortraitLook}
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.keys(portraitLookDirections).map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                    <label>
                      <span className="field-label">髮型</span>
                      <Select
                        value={data.portraitHairstyle}
                        onValueChange={changePortraitHairstyle}
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={originalHairstyle}>{originalHairstyle}</SelectItem>
                          {hairstyleGroups.map(({ label, options }) => (
                            <SelectGroup key={label}>
                              <SelectLabel>{label}</SelectLabel>
                              {options.map((item) => (
                                <SelectItem key={item} value={item}>{item}</SelectItem>
                              ))}
                            </SelectGroup>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="mt-1.5 text-[11px] text-[#666666]">
                        男生 5 種、女生 12 種；選單可上下滑動
                      </p>
                    </label>
                    <label>
                      <span className="field-label">Q版人物風格</span>
                      <Select
                        value={data.portraitCharacterStyle || realisticPortraitStyle}
                        onValueChange={(value) =>
                          setField("portraitCharacterStyle", value)
                        }
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.keys(portraitCharacterDirections).map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                    <label>
                      <span className="field-label">笑容表情</span>
                      <Select
                        value={data.portraitSmile}
                        onValueChange={(value) =>
                          setField("portraitSmile", value)
                        }
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border-black/15 bg-white text-[#171717]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[
                            "保留原表情",
                            "嘴角微笑",
                            "自然微笑",
                            "自信笑容",
                            "露牙笑",
                            "開朗笑容",
                            "沉穩不笑",
                          ].map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                  </div>
                </section>
              )}
            </div>
          </section>
          <aside className="xl:sticky xl:top-6 xl:self-start">
            <div className="overflow-hidden rounded-[28px] border-4 border-[#111111] bg-[#ffd6df] text-[#27171a] shadow-[0_22px_70px_rgba(50,0,0,.34)]">
              <div className="flex items-center justify-between border-b-2 border-[#e00000]/25 bg-[#ffc1ce] px-5 py-5 md:px-7">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-[#e00000] font-black text-white shadow-[0_0_0_3px_#ffd633]">
                    4
                  </span>
                  <div>
                    <h3 className="font-black">完整提示詞</h3>
                    <p className="text-xs text-[#6f3944]">
                      內容會隨前面輸入的資料即時更新
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetCurrentWork}
                  className="text-[#6f3944] hover:bg-white/50 hover:text-[#171717]"
                >
                  <RotateCcw />
                  清除
                </Button>
              </div>
              <pre className="max-h-[67vh] min-h-[420px] overflow-auto whitespace-pre-wrap break-words bg-[#ffe5eb] px-5 py-6 font-sans text-[13px] leading-7 text-[#27171a] md:min-h-[480px] md:px-7">
                {prompt}
              </pre>
              <div className="border-t-2 border-[#e00000]/20 bg-[#ffc1ce] p-4 md:p-5">
                <Button
                  onClick={copyPrompt}
                  disabled={isRoom && !roomReady}
                  className="h-12 w-full rounded-xl border-2 border-[#111111] bg-[#e00000] text-base font-black text-white shadow-[0_4px_0_#ffd633] hover:bg-[#c90000]"
                >
                  {copied ? (
                    <>
                      <Check />
                      已複製，可以貼到AI使用
                    </>
                  ) : (
                    <>
                      <Clipboard />
                      複製完整提示詞
                    </>
                  )}
                </Button>
              </div>
            </div>
            <div className="mt-4 flex gap-3 rounded-2xl border-2 border-[#ffd633] bg-[#111111] p-4 text-xs leading-6 text-white/80">
              <ShieldCheck className="mt-1 size-5 shrink-0 text-[#ffd633]" />
              <p>
                <strong className="text-[#ffd633]">刊登前請再核對：</strong>
                價格、坪數、電話、用途、學區、交通距離與經紀業資料。AI很會排版，但它不會替你接公平會的電話。
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
