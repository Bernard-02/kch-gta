// 地標建築：照真實外觀用程式蓋的（使用者 2026-12-27：「有名的建築的外觀你自己去找、自己做，不需要 ChatGPT 給模型」；六成像就好）。
// 參考照片在 /home/claude/refs/landmarks/（維基共享資源的截圖，只當參考、不當貼圖）。
// 每個地標一個檔案放在 js/lm/，輸出 default function build(site, kit)。零件和座標的規矩見 js/lmkit.js 開頭，做法見 LANDMARKS.md。
// 先在獨立的預覽頁看過（tools/lm_shot.py "<建築名稱>"）再放進城市。
import abellStreet from './lm/abell_street.js';
import wawasan from './lm/wawasan.js';
import lauYaKeng from './lm/lau_ya_keng.js';
import wfJetty from './lm/wf_jetty.js';
import wfTower from './lm/wf_river_tower.js';
import wfRound from './lm/wf_round_pavilion.js';
import wfCroc from './lm/wf_croc.js';
import wfToilet from './lm/wf_toilet.js';
import wfCourt from './lm/wf_court_place.js';
import wfDrinks from './lm/wf_kiosk_drinks.js';
import wfMaroon from './lm/wf_kiosk_maroon.js';
import wfGreen from './lm/wf_kiosk_green.js';
import wfPergola, { long as wfPergolaLong } from './lm/wf_pergola.js';
import wfTable from './lm/wf_table.js';
import wfBags from './lm/wf_bags.js';
import wfKebab from './lm/wf_kebab.js';
import wfCorn from './lm/wf_corn.js';
import wfCraft from './lm/wf_craft.js';
import wfUmbrella from './lm/wf_umbrella_stall.js';
import wfFoodTent from './lm/wf_food_tent.js';
import wfChinese from './lm/wf_chinese_pavilion.js';
import wfLetters from './lm/wf_letters.js';
import wfBusstop from './lm/wf_busstop.js';
import wfTicket from './lm/wf_ticket.js';
import { satay as wfSatay, gula as wfGula, souvenir as wfSouvenir } from './lm/wf_tent.js';
import { createKit } from './lmkit.js';
import { lift } from './shophouse.js';
import squareTower from './lm/square_tower.js';
import oldCourthouse from './lm/old_courthouse.js';
import fortMargherita from './lm/fort_margherita.js';
import roundTower from './lm/round_tower.js';
import postOffice from './lm/post_office.js';
import pavilion from './lm/pavilion.js';
import hongSanSi from './lm/hong_san_si.js';
import siangTi from './lm/siang_ti.js';
import chineseMuseum from './lm/chinese_museum.js';
import stThomas from './lm/st_thomas.js';
import masjidIndia from './lm/masjid_india.js';
import mcdBlock from './lm/mcd_block.js';
import sheraton from './lm/sheraton.js';
import catColumn from './lm/cat_column.js';
import catFamily from './lm/cat_family.js';
import hilton from './lm/hilton.js';
import roundHouse from './lm/round_house.js';
import gazebo from './lm/gazebo.js';
import grandMargherita from './lm/grand_margherita.js';
import sarawakPlaza from './lm/sarawak_plaza.js';
import tunJugah from './lm/tun_jugah.js';
import utc from './lm/utc.js';
import wismaBukitMata from './lm/wisma_bukit_mata.js';
import wismaHasil from './lm/wisma_hasil.js';
import riversideMain from './lm/riverside_main.js';
import gateway from './lm/gateway.js';
import huashang from './lm/huashang.js';
import segi from './lm/segi.js';
import plazaMerdeka from './lm/plaza_merdeka.js';
import merdekaPalace from './lm/merdeka_palace.js';
import plazaAurora from './lm/plaza_aurora.js';
import harbourView from './lm/harbour_view.js';
import pelitaCarpark from './lm/pelita_carpark.js';
import electraHouse from './lm/electra_house.js';
import saujana from './lm/saujana.js';
import openMarket from './lm/open_market.js';
import theHills from './lm/the_hills.js';
import lagenda from './lm/lagenda.js';
import abellHotel from './lm/abell_hotel.js';
import centrepoint from './lm/centrepoint.js';
import cityInn from './lm/city_inn.js';
import yayasanSarawak from './lm/yayasan_sarawak.js';
import barrackBlock from './lm/barrack_block.js';
import wismaEmpire from './lm/wisma_empire.js';
import borneoMuseum from './lm/borneo_museum.js';
import astana from './lm/astana.js';
import ibuPertiwi from './lm/ibu_pertiwi.js';
import dunFront from './lm/dun_front.js';
import astanaLanding from './lm/astana_landing.js';
import marian from './lm/marian.js';
import stMary from './lm/st_mary.js';
import stMaryHall from './lm/st_mary_hall.js';
import songketGallery from './lm/songket_gallery.js';
import masjidHidayatul from './lm/masjid_hidayatul.js';
import steamship from './lm/steamship.js';
import waterfrontOffice from './lm/waterfront_office.js';
import godownAmphi from './lm/godown_amphi.js';
import plazaTents from './lm/plaza_tents.js';
import tuaPekKong from './lm/tua_pek_kong.js';
import brookeCafe from './lm/brooke_cafe.js';
import tuneHotel from './lm/tune_hotel.js';
import policeCentral from './lm/police_central.js';
import brookeMemorial from './lm/brooke_memorial.js';
import bazaarW2 from './lm/bazaar_w2.js';
import bazaarE1 from './lm/bazaar_e1.js';
import bazaarE2 from './lm/bazaar_e2.js';
import bazaarW1 from './lm/bazaar_w1.js';
import padN1 from './lm/padungan_n1.js';
import padN3 from './lm/padungan_n3.js';
import padN4 from './lm/padungan_n4.js';
import padN5 from './lm/padungan_n5.js';
import padN6 from './lm/padungan_n6.js';
import padS3 from './lm/padungan_s3.js';
import padS4 from './lm/padungan_s4.js';
import padS5 from './lm/padungan_s5.js';
import padN2 from './lm/padungan_n2.js';
import padS1 from './lm/padungan_s1.js';
import padS2 from './lm/padungan_s2.js';
import bazaarMedian from './lm/bazaar_median.js';
import tarStreet from './lm/tar_street.js';
import courtYard from './lm/court_yard.js';
import cimbRow from './lm/cimb_row.js';
import bemBuilding from './lm/bem_building.js';
import busasiaRow from './lm/busasia_row.js';
import kapitRow from './lm/kapit_row.js';
import hinAnn from './lm/hin_ann.js';
import haiyenRow from './lm/haiyen_row.js';
import greenArchRow from './lm/green_arch_row.js';
import atmosferah from './lm/atmosferah.js';
import meritinHotel from './lm/meritin_hotel.js';
import hotlinkCorner from './lm/hotlink_corner.js';
import huanLoke from './lm/huan_loke.js';
import tjLane from './lm/tj_lane.js';
import goodHope from './lm/good_hope.js';
import templeShell from './lm/temple_st_shell.js';
import bukitMata from './lm/bukit_mata.js';
import majesticFront from './lm/majestic_front.js';
import hokkienRow from './lm/hokkien_row.js';
import bazaarWhite from './lm/bazaar_white.js';
import opengGrey from './lm/openg_grey.js';
import chungHing from './lm/chung_hing.js';
import riversideMajestic from './lm/riverside_majestic.js';
import riverbank from './lm/riverbank.js';
import dun from './lm/dun.js';
import { s6a, s6b, s6c } from './lm/padungan_s6.js';
import { s7, s8a, s8b, s8c, s8d } from './lm/padungan_s7.js';
import padN7 from './lm/padungan_n7.js';
import { n8, corner as n8c, hotel as padHotel } from './lm/padungan_n8.js';
import padS9 from './lm/padungan_s9.js';
import padN9 from './lm/padungan_n9.js';
const pw = { s6a, s6b, s6c, s7, s8a, s8b, s8c, s8d, n7: padN7, n8, n8c, ht: padHotel, s9: padS9, n9: padN9 };   // 浮羅岸往西那一段（外框在 tools/padungan_w.py 切）
import indiaStreet from './lm/india_street.js';
import plazaFront from './lm/plaza_front.js';
import { block, isBlock, blockSolid } from './lm/blocks.js';   // 浮羅岸附近整棟整棟的樓（第 52 版；一棟一份資料）

// 名稱要跟 kuching.json 裡 buildings[].n 一樣；地圖上沒有名字的建築用「#編號」（buildings[].id）。face：正面朝哪——{ to: [東, 北] } 朝著那個點（資料座標）
// keep：[x0, x1, z0, z1]（地標的局部座標）外框以外另外要空出來的一塊（雨遮底下、前院）：路燈、護柱、花槽不要長在這裡
export const LANDMARKS = {
  // 第 35 版：海唇街（使用者 2026-12-28：「靠近舊法庭這邊，也不對喔，這邊的建築也幫我調整」）
  '#3029': { build: bazaarWhite, face: { to: [-436, 26], exact: true } },           // 舊法庭對面的轉角白樓（Main Bazaar 2～6 號）：圓轉角、直鰭片
  '#3030': { build: bazaarW1, face: { to: [-360, 0], exact: true } },               // 海唇街店屋第一排（1-02～1-16，白樓到 Bishopgate 街口）
  '#3031': { build: bazaarW2, face: { to: [-285, -45], exact: true } },               // 第二排（2-01～2-19，Bishopgate 到 China Street）
  '#3032': { build: bazaarE1, face: { to: [-205, -95], exact: true } },               // 第三排西半（3-01～3-20）
  '#3033': { build: bazaarE2, face: { to: [-140, -130], exact: true } },               // 第三排東半（3-21～3-32，到 Wayang 街口）
  '#3101': { build: padN1, face: { to: [957.3, -663.6], exact: true } },             // 浮羅岸靠牌坊那一段（第 49 版）：北側 Kosmec～天利
  '#3102': { build: padN2, face: { to: [911.2, -638.5], exact: true } },             // 北側 Lavender～Lima Sekawan
  '#3103': { build: padS1, face: { to: [968.3, -625.8], exact: true } },             // 南側街角茶室～白牆灰邊那間
  '#3104': { build: padS2, face: { to: [930.0, -604.8], exact: true } },             // 南側 Saloon Supplies～慶福汽車零件
  '#3105': { build: padN3, face: { to: [864.5, -604.4], exact: true } },            // 北側萬能燒臘～義成貸款（第 50 版）
  '#3106': { build: padN4, face: { to: [820.9, -569.4], exact: true } },            // 北側古晉新世界～永香（第 50 版）
  '#3107': { build: padN5, face: { to: [740.5, -482.5], exact: true } },            // 北側警局～丁丁麵（第 50 版）
  '#3108': { build: padN6, face: { to: [777.1, -529.1], exact: true } },            // 北側民豐居～轉角（第 50 版）
  '#3109': { build: padS3, face: { to: [889.4, -574.8], exact: true } },            // 南側砂樂水果、HAI-O（第 50 版）
  '#3110': { build: padS4, face: { to: [850.6, -544.7], exact: true } },            // 南側成園～粉紅轉角（第 50 版）
  '#3111': { build: padS5, face: { to: [809.4, -508.0], exact: true } },            // 南側新寶寶茶室～石板藍轉角（第 50 版）
  '#3112': { build: pw.s6a, face: { to: [775.5, -465.0], exact: true } },            // 南側靜思書軒～Olive（第 51 版）
  '#3113': { build: pw.s6b, face: { to: [757.0, -437.2], exact: true } },            // 南側正易～保元食品（第 51 版）
  '#3114': { build: pw.s6c, face: { to: [739.9, -411.5], exact: true } },            // 南側 Nobleman～Lang Er 轉角（第 51 版）
  '#3115': { build: pw.n7, face: { to: [713.0, -439.0], exact: true } },            // 北側龍記～施工中的空屋（第 51 版）
  '#3116': { build: pw.n8, face: { to: [679.2, -409.3], exact: true } },            // 北側大賓、Vono～轉角（第 51 版）
  '#3117': { build: pw.n8c, face: { to: [694.0, -410.3], exact: true } },            // 北側老街美食風味（第 51 版）
  '#3118': { build: pw.s7, face: { to: [652.0, -367.5], exact: true } },            // 南側 at&a～橘色咖啡店（第 51 版）
  '#3119': { build: pw.s8a, face: { to: [681.4, -373.1], exact: true } },            // 南側 Padungan Street Food（第 51 版）
  '#3120': { build: pw.s8b, face: { to: [694.6, -376.0], exact: true } },            // 南側紅色高樓（第 51 版）
  '#3121': { build: pw.s8c, face: { to: [711.8, -382.8], exact: true } },            // 南側兩間矮紅屋（第 51 版）
  '#3122': { build: pw.s8d, face: { to: [728.3, -398.7], exact: true } },            // 南側新光福州大包（第 51 版）
  '#3123': { build: pw.s9, face: { to: [476.1, -311.0], exact: true } },            // 南側 The Red Chamber～Sheraton 旁（第 51 版）
  '#3124': { build: pw.n9, face: { to: [456.4, -344.3], exact: true } },            // 北側歡樂茶室隔壁～24 Laundry（第 51 版）
  '#3125': { build: pw.ht, face: { to: [737.2, -407.4], exact: true } },            // Padungan Hotel（第 51 版）
  '#90738': { build: opengGrey, face: { to: [-459.7, -13.9], exact: true } },       // 白樓南邊隔一條空巷的灰樓（以前是銀行）：凹進去的花崗石板子、直鰭片
  // 第 29 版：Tunku Abdul Rahman／Abell 路口到貓柱（使用者 2026-12-28：「這些店屋在游戲裏都不正確」）
  '#13545': { build: cimbRow, face: { to: [602, -300] } },          // CIMB 那一排：路口東北角的停車場後面
  '#76339': { build: bemBuilding, face: { to: [560, -292] } },      // 路口西南角的粉紅鋸齒樓（BEM Grace、Feast & Furious）
  '#97917': { build: busasiaRow, face: { to: [598, -270] } },       // 幼蘋樓（BusAsia、東馬一條龍）、RJ Cafe、Wisma Ho Ho Lim
  '#97918': { build: kapitRow, face: { to: [578, -400] } },         // 加帛旅社和往東七間
  '#3040': { build: huanLoke, face: { to: [430, -330], exact: true } },   // 歡樂茶室：浮羅岸這一排最西邊、朝 Tun Jugah 車道的紅山牆（使用者 2026-12-29 附街景）
  '#3027': { build: hotlinkCorner, face: { to: [602.5, -400] } },   // Boonia 隔壁、小巷口的那一間：樓下 Hotlink、樓上刺青店
  '#3028': { build: goodHope, face: { to: [-90, -267], exact: true }, keep: [-10.6, 5, 4.4, 7.9] },          // Corner of Good Hope：壽山亭下來、大伯公廟對面的三層樓；keep：左邊的鐵皮棚、門口兩棵灌木
  '#91126': { build: templeShell, face: { to: [-90.8, -291.5], exact: true }, keep: [-8.2, 6, 10.4, 13.6] },          // Corner of Good Hope 左邊整修中的空樓：外面一圈紅色鋼架、綠色防塵網（2026-02 的街景）；看得穿，不登記 SOLID；keep：圍籬和木條護欄中間的碎石地
  '#90369': { build: hokkienRow, face: { to: [-4.19, -330.46], exact: true }, at: [-46, -365], keep: [-16, 26, 12, 18.2] },   // 福建公會、John's Place、Yung Hong、Mr. Clean 那一排：壽山亭停車場對面
  '#13913': { build: hinAnn, face: { to: [556, -360] } },           // 興安會館、XPAX、CPH Travel、My Place、海園燕窩、Bo-ni
  '#73998': { build: haiyenRow, face: { to: [520, -345] } },        // 人間茶坊、福海點心、源福肉乾…西側山牆是漁夫壁畫
  '#97952': { build: atmosferah, face: { to: [535, -262] } },       // 萊姆綠的 Atmosferah 餐廳那一長排（西端是玻璃銀行）
  '#42039': { build: meritinHotel, face: { to: [625, -385] } },     // Meritin Hotel：七層白色直鰭片，東邊三層店屋
  '#14181': { build: chungHing, face: { to: [600, -382] } },        // 中興酒店，東邊到 Borneo Rednecks
  '#13587': { build: greenArchRow, face: { to: [508, -370] } },     // 青天書店、海華樓、Nasi Lemak Bamboo；東面是綠框拱窗的白山牆
  // 第 27 版：大伯公廟整組照街景重蓋（取代使用者給的 ChatGPT 模型）。蓋的時候用自己的座標（tpk_plan.js 的 T），face 只是給預覽和外框用
  '#85008': { build: policeCentral, face: { to: [-674, -168] } },                       // 中央警局：寶藍尖拱、藍屋瓦，正面朝 Jalan Khoo Hun Yeang
  '#89505': { build: brookeCafe, face: { to: [-39.5, -245.7] } },                       // James Brooke Bistro & Cafe：河濱公園裡的木造開放餐廳，正面朝西南
  '#37280': { build: tuneHotel, face: { to: [120, -245] }, at: [144.5, -243] },                            // Tune Hotel：Jalan Borneo 上五層的白色長條樓
  'Tua Pek Kong Temple': { build: tuaPekKong, face: { to: [-64.6, -238.3], exact: true } },
  // 第 25 版：同一次街景普查的第二批
  'Electra House': { build: electraHouse, face: { to: [-768, -113], exact: true } },
  'Saujana Car Park Complex': { build: saujana, face: { to: [-820, -238], exact: true } },
  '#3015': { build: openMarket, face: { to: [-762, -93], exact: true } },      // 露天市場的白塔和紅瓦亭
  'The Hills': { build: theHills, face: { to: [190, -300], exact: true }, at: [172, -372.6], keep: [11, 21, 73, 82] },   // 上面是 Pullman；at：模型的高度照這一點的地面算
  'Lagenda': { build: lagenda, face: { to: [52, -300], exact: true }, at: [61, -378.4], keep: [15, 27, 62, 68] },
  'Abell Hotel': { build: abellHotel, face: { to: [535, -244.6], exact: true } },
  'Centrepoint Shopping Centre': { build: centrepoint, face: { to: [466.5, -192.3], exact: true } },
  'City Inn': { build: cityInn, face: { to: [643.4, -314.5], exact: true } },
  'Yayasan Sarawak Building': { build: yayasanSarawak, face: { to: [-764.2, -291.5], exact: true }, keep: [-9, 4, 16, 21] },
  '#81997': { build: barrackBlock, face: { to: [-597.8, -244.9], exact: true }, keep: [-28, -18, -3, 4] },   // 有老虎窗的老樓；keep 是小巷上的藍色拱棚
  'Wisma Empire': { build: wismaEmpire, face: { to: [-762.8, -207.8], exact: true } },
  '#3014': { build: borneoMuseum, face: { to: [-756, -372], exact: true }, at: [-770, -430] },   // 婆羅洲文化博物館：蓋在草坡平台上，在玩家走得到的範圍西南角外面
  '#3016': { build: astana, face: { to: [-458, 344], exact: true }, at: [-438, 436] },             // 對岸的總督府
  'The Marian': { build: marian, face: { to: [-182.4, -215.8], exact: true }, keep: [-19.5, 19.3, 0.8, 19.7], at: [-262, -262] },   // at：坐在山丘上的平台（擋土牆在 js/lm/wawasan.js）
  'SK St. Mary (M)': { build: stMary, face: { to: [-189.6, -467.5], exact: true }, keep: [-27.2, 30.1, 2.4, 36.3] },
  '#3017': { build: stMaryHall, face: { to: [-270.7, -291.7], exact: true } },
  'Songket and Keringkam Gallery': { build: songketGallery, face: { to: [-686.3, -346.9], exact: true }, keep: [-10.2, 17.9, 1.6, 21.7] },
  'Masjid Hidayatul Rahman': { build: masjidHidayatul, face: { to: [530.6, 96.5], exact: true }, keep: [-9.7, 6.7, 11.1, 19.5] },
  'Sarawak Steamship': { build: steamship, face: { to: [-412.1, -6.8], exact: true }, keep: [-20, 20, 10, 12.5] },   // 河濱的舊倉庫
  '#88666': { build: waterfrontOffice, face: { to: [-384.9, -24.9], exact: true } },
  '#40290': { build: godownAmphi, face: { to: [-311.5, -81.1], exact: true }, keep: [-13.6, 13.6, 7, 8.5] },
  '#98992': { build: plazaTents, face: { to: [-409.4, 68.6], exact: true }, keep: [-6.4, 38.6, 20.1, 25.5] },
  // 第 24 版：自己沿著 Google 街景找出來的（使用者 2026-12-28：「你不能自己找哪裏缺了補上去嗎」）
  'UTC Kuching (Urban Transformation Centre)': { build: utc, face: { to: [325.5, -300], exact: true }, keep: [-46, -34, 48, 56] },
  'Wisma Bukit Mata Kuching': { build: wismaBukitMata, face: { to: [365.3, -238.1] }, keep: [-38, 38, 13, 17] },
  'Wisma Hasil': { build: wismaHasil, face: { to: [328.4, -395.9], exact: true }, keep: [-9, 9, 15, 21], at: [298, -315] },
  'Riverside Shopping Complex': { build: riversideMain, face: { to: [254.5, -148.4], exact: true }, at: [250, -158] },   // 飯店主樓＋商場＋西邊的停車樓；前面的平台、花圃是 majestic-front
  '#3011': { build: gateway, face: { to: [355.25, 500], exact: true } },      // Gateway Kuching、華商大廈、SEGi：在玩家走得到的範圍南邊外面，是天際線
  '#3012': { build: huashang, face: { to: [265, 500], exact: true } },
  '#3013': { build: segi, face: { to: [298.5, 500], exact: true } },
  'Plaza Merdeka': { build: plazaMerdeka, face: { to: [-668.2, -300.8], exact: true }, keep: [-19, 2, 32, 46.5] },   // 商場＋上面的 Waterfront Hotel
  'Merdeka Palace Hotel & Suites': { build: merdekaPalace, face: { to: [-784, -267], exact: true } },
  'Plaza Aurora': { build: plazaAurora, face: { to: [-458, -221], exact: true }, keep: [-17, 19, 41, 54.5] },
  'Harbour View Hotel': { build: harbourView, face: { to: [-81, -259], exact: true } },
  'PELITA Car Park Complex': { build: pelitaCarpark, face: { to: [-177, -248], exact: true } },
  // 使用者 2026-12-28 的三張街景：Riverbank Suites 往前的白色飯店、Sarawak Plaza（連後面的 SEDC 辦公樓）、對面棕色的 Tun Jugah
  'Grand Margherita Hotel': { build: grandMargherita, face: { to: [343, -212], exact: true }, keep: [-12, 7, 44, 61] },
  'Sarawak Plaza': { build: sarawakPlaza, face: { to: [396, -290], exact: true }, keep: [-43, 23, 18, 36.5] },
  'Tun Jugah Mall': { build: tunJugah, face: { to: [499, -153], exact: true } },
  // 達魯哈納橋北端旁邊和 Pengkalan Sapi 的涼亭（以前是白色圓筒、小洋房）
  ...Object.fromEntries([86966, 86967, 92012, 92013, 92014, 92015, 94288].map((id) => ['#' + id, { build: gazebo, face: [0, -1], high: true }])),
  'Kuching Square Tower': { build: squareTower, face: { to: [-470, 20] } },            // 方塔：門朝南（朝舊法院、海唇街口），背後是河
  'Old Court House': { build: oldCourthouse, face: { to: [-479, 41] } },               // 舊法院：鐘樓和前院朝東北（朝布洛克紀念碑、河邊）
  'Fort Margherita': { build: fortMargherita, face: { to: [-10, 40] } },               // 瑪格麗塔堡（北岸）：朝河
  'Round Tower': { build: roundTower, face: { to: [-480, -90] } },                     // 圓塔：兩座圓塔朝東邊的大路
  'Pejabat Pos Besar Kuching': { build: postOffice, face: { to: [-545, -135] } },      // 郵政總局：柱廊朝西邊的大路
  'The Pavilion': { build: pavilion, face: { to: [-490, -108] } },                     // The Pavilion（紡織博物館）：朝東邊的大路
  'Hong San Si Temple': { build: hongSanSi, face: { to: [-160, -233] } },              // 鳳山寺：朝花香街
  '#3025': { build: lauYaKeng, face: { to: [-433.7, -126.9] }, keep: [-7.9, 7.9, 14.3, 16.4] },   // 老爺宮口：上帝廟對面、古晉潮州公會的小吃中心（外框是 tools/build_bays.py 從 #90735 切出來的）；keep：門口不放護柱花槽
  'Hiang Thian Siang Ti Temple': { build: siangTi, face: { to: [-425, -120] } },       // 上帝廟：朝亞答街
  'Chinese History Museum': { build: chineseMuseum, face: { to: [-106, -229] } },     // 華族歷史文物館：正面（兩個弧形雨披的門）朝西南的馬路；背面朝河邊的草地
  "St. Thomas' Cathedral": { build: stThomas, face: { to: [-545, -262] } },            // 聖多馬座堂：門廊朝西北
  'Masjid India Bandar Kuching': { build: masjidIndia, face: { to: [-667, 100] } },    // 印度清真寺（水上清真寺）：大門朝岸邊
  'Sheraton Kuching Hotel': { build: sheraton, face: { to: [380, -300] } },            // 喜來登：內凹的玻璃正面朝西北（使用者 2026-12-27 附街景要求）
  '#39823': { build: mcdBlock, face: { to: [350, -235] }, keep: [-16.2, 16, -11, 12.9] },   // 浮羅岸路口的張和興／McDonald's／MIXUE／Solarvest 那一棟：正面朝西邊的停車場，四面都做、騎樓三面連通（第 36 版照 2026-02 街景重做；四周地上的東西在 lm/mcd_yard.js）
  'Hilton Kuching': { build: hilton, face: { to: [32, -185.4], exact: true } },        // Hilton：白色長條大樓，正面朝西北的 Jalan Tunku Abdul Rahman（使用者 2026-12-27 附街景要求）
  '#4740': { build: roundHouse, face: { to: [223.8, -170], exact: true } },            // Riverbank Suites 旁邊轉角那棟圓形、圓錐木瓦屋頂的（使用者 2026-12-27 附街景：「是這個才對」）
  'Riverbank Suites': { build: riverbank, face: { to: [243.7, -176.9], exact: true }, keep: [-16, 18, 17, 27] },   // Riverbank Suites + Imperial Riverbank Hotel：粉橘色那一整棟，弧形雨遮朝西南的 Jalan Tunku Abdul Rahman（兩塊外框在 build_map.py 的 MERGE 合成一塊；使用者 2026-12-27 附街景要求）
  'Riverside Majestic Hotel Astana Wing': { build: riversideMajestic, face: { to: [172.9, -111.2], exact: true } }, // Riverside Majestic 的 Astana Wing：弧形藍玻璃裙樓在西北角（Jalan Tunku Abdul Rahman／Jalan Borneo 路口），白色高樓。外框是對著衛星圖描的（build_map.py 的 EXTRA_BUILDINGS）
};

// 整棟是實心的大樓：[從地面到這個高度都擋得住視線（保守一點）, 外框往內縮幾公尺]；後面可以再加 [四邊形（資料座標）, 高度]：外框裡只有一塊是高的、或外框縮不進實牆的
const SOLID = {
  '#3029': [0, 0, [[-419.3, -7.1], [-430.7, 0.7], [-434.7, -5.3], [-423.3, -13.0]], 10.5], '#90738': [0, 0, [[-442.9, -15.9], [-450.2, -27.9], [-440.7, -33.7], [-433.4, -21.7]], 13.3],
  'Harbour View Hotel': [30, 9], 'Hilton Kuching': [9, 8], 'Wisma Bukit Mata Kuching': [14, 6], 'Wisma Hasil': [20, 6], 'Merdeka Palace Hotel & Suites': [14, 8], 'Plaza Merdeka': [12, 8],
  'Riverside Shopping Complex': [11, 11], 'Riverbank Suites': [10, 8], 'Sarawak Plaza': [11, 8], 'Tun Jugah Mall': [0, 0, [[423.3, -239.8], [417.2, -252.0], [470.8, -278.9], [477.0, -266.8]], 14.5], 'Abell Hotel': [18, 5], 'City Inn': [14, 5], 'Centrepoint Shopping Centre': [10, 5],
  'The Hills': [10, 8], 'Lagenda': [16, 8], '#37280': [16, 6], '#85008': [7, 3], 'Yayasan Sarawak Building': [16, 7], '#39823': [13, 2.9], 'Plaza Aurora': [10, 6],
  '#13545': [9.9, 3], '#76339': [11, 4.5], '#97917': [9, 4.5], '#97918': [7, 5], '#3027': [0, 0, [[598.7, -362.3], [603.7, -362.9], [606.1, -342.0], [601.4, -341.4]], 5.6], '#13913': [4, 5], '#73998': [2.9, 5], '#13587': [3.4, 5], '#42039': [10.6, 4.6, [[611.4, -366.8], [621.3, -368.1], [624.4, -345.3], [614.5, -344]], 24.4], '#97952': [0, 0, [[493.4, -222.7], [543.7, -248.4], [548.1, -239.9], [497.8, -214.1]], 13.9], '#14181': [6.2, 5.2], '#3028': [9.4, 3.6], '#90369': [10.9, 3.6],
};

// 不是建築的地標（雕像、柱子）：擺在地圖上的一個點，場地是那個點周圍 size 公尺見方的一塊
export const PROPS = {
  'wf-jetty': { build: wfJetty, size: 8 },   // 河濱的碼頭亭 ×3（位置在 js/riverside.js 的 props，下面的 wf-* 都是）
  'wf-tower': { build: wfTower, size: 8 }, 'wf-round': { build: wfRound, size: 8 }, 'wf-croc': { build: wfCroc, size: 2 }, 'wf-toilet': { build: wfToilet, size: 14 }, 'wf-court': { build: wfCourt, size: 26 },
  'wf-kiosk-drinks': { build: wfDrinks, size: 6 }, 'wf-kiosk-maroon': { build: wfMaroon, size: 6 }, 'wf-kiosk-green': { build: wfGreen, size: 6 }, 'wf-table': { build: wfTable, size: 3 },
  'wf-bags': { build: wfBags, size: 4 }, 'wf-kebab': { build: wfKebab, size: 5 }, 'wf-corn': { build: wfCorn, size: 6 }, 'wf-craft': { build: wfCraft, size: 6 }, 'wf-umbrella': { build: wfUmbrella, size: 6 }, 'wf-food-tent': { build: wfFoodTent, size: 14 },
  'wf-chinese-pavilion': { build: wfChinese, size: 7 }, 'wf-letters': { build: wfLetters, size: 7 }, 'wf-busstop': { build: wfBusstop, size: 15 }, 'wf-ticket': { build: wfTicket, size: 3 },
  'wf-tent-satay-dark': { build: (s, k) => wfSatay(s, k, { cloth: '#4a4a50' }), size: 6 },
  'wf-pergola': { build: wfPergola, size: 14 }, 'wf-pergola-long': { build: wfPergolaLong, size: 18 },
  'wf-tent-satay': { build: (s, k) => wfSatay(s, k), size: 6 }, 'wf-tent-gula': { build: (s, k) => wfGula(s, k), size: 6 }, 'wf-tent-souvenir': { build: (s, k) => wfSouvenir(s, k), size: 6 },
  'astana-landing': { build: astanaLanding, size: 10, face: { to: [-438.4, 246.6], exact: true }, keep: 7 },   // 總督府的碼頭亭、圍牆、草坡上的 ASTANA 字
  'ibu-pertiwi': { build: ibuPertiwi, size: 14 },   // 大旗桿和 Dataran Ibu Pertiwi：底座、看台、亭子、水階、河邊的紅瓦長屋（座標在 D.ibu）
  'dun-front': { build: dunFront, size: 14 },         // 州議會前面的河岸廣場：弧形看台、斜面、步道（座標在 D.ibu.dun）
  memorial: { build: brookeMemorial, size: 10, face: { to: [-464.3, 68], exact: true }, keep: 4 },              // 舊法院前的布洛克紀念碑
  wawasan: { build: wawasan, size: 4 },   // Jalan Wawasan 爬坡段的擋土牆、欄杆、有頂的斜坡走廊（位置和高度照 terrain.json 的 win）
  'bazaar-median': { build: bazaarMedian, size: 4 },   // 海唇街分隔島：花盆、T 字路燈、電線、路名牌（座標寫在檔案裡）
  'plaza-front': { build: plazaFront, size: 4 },   // Sarawak Plaza 門口：花台、KFC 的帳篷頂、Pizza Hut、郵筒（第 52 版；座標寫在檔案裡）
  'tar-street': { build: tarStreet, size: 4 },   // 貓家族雕像到 Riverside Majestic：分隔島的花槽和燈、廣場的花圃、銀行前的欄杆和灌木、Grand Margherita 前面的棕櫚和白球燈（座標寫在檔案裡）
  'court-yard': { build: courtYard, size: 4 },   // 舊法庭前庭和東側草地：石墩、樹籬、綠燈柱、立體字、蒲公英燈、i 牌（座標寫在檔案裡）
  'majestic-front': { build: majesticFront, size: 4 },   // Riverside Majestic 前面：架高停車平台的白牆欄杆、旗桿、半地下的店、花圃、招牌、候車亭（座標在 tools/data/majestic.json 和檔案裡）
  'bukit-mata': { build: bukitMata, size: 4 },   // Jalan Bukit Mata 下坡：欄杆、壽山亭停車場的小屋和圍籬、坡上的灌木、坡底的黑白路墩、松樹、竹子（座標寫在檔案裡）
  'tj-lane': { build: tjLane, size: 4 },   // Tun Jugah 和歡樂茶室中間的車道：三球路燈、停車牌、防撞柱、長花槽、後巷的矮棚（座標寫在檔案裡）
  'abell-street': { build: abellStreet, size: 4 },   // 貓柱安全島的綠籬、石板路、路口的欄杆（座標寫在檔案裡）
  'cat-column': { build: catColumn, size: 8, face: { to: [503, -347.8], exact: true } },   // 貓柱（浮羅岸路口）：正面朝西邊的浮羅岸路
  'cat-family': { build: catFamily, size: 9, face: { to: [380, -205], exact: true } },   // 貓家族雕像（McDonald's 前面的安全島）：大白貓朝西
  dun: { build: dun, size: 160, face: { to: [-251.7, 177.4], exact: true }, keep: 84 },  // 砂拉越州議會大廈（北岸）：金色傘形屋頂、九角星平面，蓋在河邊的草丘上，正面朝西南對著河（world.js 會照地圖資料的 special.dun.f 給正確的方向）。keep：這個半徑裡不放路燈護柱
};

// 自己登記「踩得到的高度」（world.addGround：台階、平台、亭子的地板）的地標。高度是函數，背景工人交不過來，所以畫面那邊開始前會把這幾個再跑一次、只收高度（js/world.js 的 stepOn）。
// 新的地標用了 addGround 就把名字（或 PROPS 的種類）加進來；忘了加也會動，只是進遊戲以後才補、主控台會提醒
export const STEP_ON = new Set(['majestic-front', 'ibu-pertiwi', 'dun-front', 'Tua Pek Kong Temple', 'Plaza Aurora', 'Sarawak Plaza', '#86966', '#86967', '#92012', '#92013', '#92014', '#92015', '#94288', '#90369',
  'wf-jetty', 'wf-tower', 'wf-round', 'wf-toilet', 'wf-chinese-pavilion', 'wf-busstop', 'wf-pergola', 'wf-pergola-long', 'memorial', 'wawasan']);

const inPoly = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

export function createLandmarks(world, env) {
  const kit = createKit(world, env);
  // 自己登記了「踩得到的高度」（world.addGround）的地標：畫面那邊要照這份清單再跑一次它的 build（不收幾何），才拿得到那幾個函數（js/stage.js）
  kit.grounds = [];
  const ground0 = world.addGround, mine = (who, f) => { world.addGround = (g) => { if (!kit.grounds.includes(who)) kit.grounds.push(who); ground0?.(g); }; try { return f(); } finally { world.addGround = ground0; } };
  // 地勢：地標都是照「地面在 y = 0」蓋的，蓋完整棟抬到場地的高度（kit.baseY；碰撞的高度範圍、走得上去的地板也照它）。
  // 建築：坐在外框上最低的那一點（高的那一側埋進坡裡；坡腳的幾個地標在 tools/build_terrain.py 的 PADS 整平過，所以大多是 0）。
  // 不是建築的（雕像、州議會）：中心點的高度。
  const TR = world.terrain;
  const raised = (base, f) => { kit.baseY = base; lift.begin(); try { return f(); } finally { lift.end(base); kit.baseY = 0; } };
  return {
    kit,
    stepOn: (b) => STEP_ON.has(b.n) || STEP_ON.has('#' + b.id),
    has: (b) => !!((b.n && LANDMARKS[b.n]) || LANDMARKS['#' + b.id] || isBlock(b)),
    // 擋得住視線的部分（給 cull.js）：[高度, 外框往內縮幾公尺]；沒有列的（開放的、形狀跟外框差很多的）不算
    solid: (b) => SOLID[b.n] || SOLID['#' + b.id] || (!(b.n && LANDMARKS[b.n]) && !LANDMARKS['#' + b.id] && isBlock(b) ? blockSolid(b) : undefined),
    // 蓋這一棟。回傳 true = 這棟由地標程式負責（碰撞也是），world.js 不用再照一般建築畫
    build(b, poly) {
      const L = (b.n && LANDMARKS[b.n]) || LANDMARKS['#' + b.id] || (isBlock(b) ? block : null);
      if (!L) return false;
      const site = kit.site(b, poly, L.face); (world.lmSites = world.lmSites || {})[b.id] = site.F;
      raised(L.at ? TR.h(L.at[0], -L.at[1]) : TR && TR.top > 0 ? TR.minMax(poly, 2)[L.high ? 1 : 0] : 0, () => mine({ id: b.id }, () => L.build(site, kit))); // at：坐在這一點（門口）的高度；high：坐在最高的那一點（自己有台基的涼亭）
      if (L.keep && world.addKeepOut) {
        const [kx0, kx1, kz0, kz1] = L.keep, q = [[kx0, kz0], [kx1, kz0], [kx1, kz1], [kx0, kz1]].map(([x, z]) => { const p = site.F.p(x, 0, z); return [p[0], p[2]]; });
        world.addKeepOut((x, z, r = 0) => inPoly(q, x, z) || (r > 0 && q.some((c, i) => { const d = q[(i + 1) % 4], ex = d[0] - c[0], ez = d[1] - c[1], t = Math.max(0, Math.min(1, ((x - c[0]) * ex + (z - c[1]) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - c[0] - ex * t, z - c[1] - ez * t) < r; })));
      }
      // 地標的外框裡常有開放的前院、迴廊（不像一般建築整塊是牆）：路燈、護柱、花槽、路邊停的車不要長進來
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of poly) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      if (world.addKeepOut) world.addKeepOut((x, z, r = 0) => x > x0 - r && x < x1 + r && -z > y0 - r && -z < y1 + r && inPoly(poly, x, -z));
      return true;
    },
    // 在 (x, y)（資料座標）蓋一個不是建築的地標。face：正面朝哪（不給就用 PROPS 裡登記的）。回傳 true = 蓋了
    prop(kind, x, y, face) {
      const P = PROPS[kind];
      if (!P) return false;
      const h = P.size / 2;
      const site = kit.site({ n: kind, id: 0, k: 'prop', lv: 1 }, [[x - h, y - h], [x + h, y - h], [x + h, y + h], [x - h, y + h]], face || P.face);
      (world.lmProps = world.lmProps || []).push([kind, x, y, P.size]);   // 給 tools/shell_check.py 對照
      raised(TR ? TR.h(x, -y) : 0, () => mine({ kind, x, y, face }, () => P.build(site, kit)));
      if (P.keep && world.addKeepOut) world.addKeepOut((px, pz, r = 0) => Math.hypot(px - x, pz + y) < P.keep + r);
      return true;
    },
    // 有頂蓋的徒步街（印度街）：蓋它的採光罩
    cover(pz) { if (pz.cov) raised(TR && pz.c ? TR.h(pz.c[0], -pz.c[1]) : 0, () => indiaStreet(pz, kit)); },
    makeAtlas: kit.makeAtlas,
  };
}
