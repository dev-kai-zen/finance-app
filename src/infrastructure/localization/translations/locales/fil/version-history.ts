import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const versionHistory = {
  heading: "Kasaysayan ng Bersyon",
  continue: "Magpatuloy",
  dismissAccessibility: "Isara ang kasaysayan ng bersyon",
  versionLabel: "Bersyon %{version}",
  empty: "Wala pang release notes para sa bersyong ito.",
  categories: {
    new: "Bago:",
    improve: "Pinaunlad:",
    fix: "Inayos:",
    feature: "Bagong Feature",
    update: "Update",
    accounts: "Mga Account",
    transactions: "Mga Transaksyon",
    calendar: "Kalendaryo",
    budgets: "Mga Badyet",
    scheduledTransactions: "Naka-iskedyul na Transaksyon",
    creditCards: "Mga Credit Card",
    goals: "Mga Layunin",
    reports: "Mga Ulat at Analytics",
    security: "Privacy at Seguridad",
    backup: "Backup at Pag-sync",
    general: "Pangkalahatan",
  },
  v180: {
    date: "Nobyembre 18, 2026",
    newItem1:
      "I-export ang lahat ng account, kasalukuyang balanse, at buod ng pocket sa isang malinis na CSV spreadsheet.",
    newItem2:
      "Mag-import ng mga account mula sa spreadsheet sa unang pag-setup ng app.",
    newItem3:
      "Gumawa agad ng bagong uri ng account habang nagtutugma ng accounts sa data import.",
    newItem4:
      "Pumili mula sa mahigit 150 opisyal na pera sa buong mundo na may angkop na simbolo.",
    newItem5:
      "Mag-import ng mga credit card account at transaksyon kasama ang credit limit at petsa ng singil.",
    newItem6:
      "Magbigay ng babala bago i-overwrite ang mas bagong Quick Sync data mula sa ibang device, na may opsyonal na pangalan ng device.",
    improveItem1:
      "Maghanap at magsala ng pera nang mabilis habang nag-o-onboarding.",
    improveItem2:
      "Linawin ang mga label ng uri ng account upang maging mas madali ang pag-aayos.",
    improveItem3:
      "Itampok ang pag-export ng mga CSV file at pag-collapse ng mga grupo sa walkthrough.",
    improveItem4:
      "Pabilisin ang pagbukas ng app at pag-load ng Home, Accounts, Transactions, Calendar, at Search.",
    improveItem5:
      "Pahusayin ang bilis ng pag-scroll, pagsasala, at pag-type sa malalaking listahan ng transaksyon at budget.",
    improveItem6:
      "Iangkop ang mga mungkahi sa Chat with Kai gamit ang sarili mong mga account para sa gastos, kita, at paglipat.",
    improveItem7:
      "Ipakita nang malinaw ang limitasyon ng libreng plano na may opsyong mag-Unlock ng Pro habang nag-i-import.",
    improveItem8:
      "Itampok ang hilera ng transaksyon sa walkthrough upang ipakita ang mabilisang pag-swipe pakaliwa para sa Duplicate at Delete.",
    fixItem1:
      "Inayos ang pag-navigate sa pag-import sa onboarding para makabalik sa mga opsyon nang hindi naiipit.",
    fixItem2:
      "Pinanatiling nakapirmi ang kahon ng paghahanap ng currency sa itaas na may gabay pababa.",
    fixItem3:
      "Inalis ang pagkaantala sa pagbukas ng form ng transaksyon gamit ang mabilis na skeleton loader at mas madaling pinduting buton ng pagsasara.",
    fixItem4:
      "Ayusin ang hindi kailangang background update ng widget at pagbagal pagbalik sa app para mabilis ang pindot.",
    fixItem5:
      "Ayusin ang hindi agarang pag-refresh ng listahan ng transaksyon kapag nagdagdag gamit ang quick entry.",
    fixItem6:
      "Panatilihing buo ang usapan at mga draft na transaksyon sa Chat with Kai kapag nag-edit o muling nagbukas nito.",
    fixItem7:
      "Palitan ang Balance date sa Petsa ng pagbukas at ayusin ang pagitan ng mga card sa Hakbang 1 ng import.",
    fixItem8:
      "Pahusayin ang katatagan ng memorya at pigilan ang biglaang pagsara ng app kapag nag-reset ng data matapos ang maraming transaksyon.",
    fixItem9:
      "Ayusin ang pagtalon ng mga buton kapag lumilipat ng screen at itago ang mga ad habang bukas ang keyboard.",
    fixItem10:
      "Ayusin ang lumang target sa Monthly Budget widget matapos baguhin ang target para sa isang buwan.",
    fixItem11:
      "Pabilisin ang Dashboard, pag-refresh ng mga subscription, at CSV export, at ayusin ang kabuuan ng maraming kategorya.",
    fixItem12:
      "Ayusin ang naka-iskedyul na bayad sa subscription na nagdaragdag sa balanse sa halip na magbawas.",
  },
  v170: {
    date: "Nobyembre 18, 2026",
    newItem1:
      "Subaybayan ang mga suskripsyon at bayarin gamit ang renewal countdown, trial dates, at kabuuang buwanang gastos.",
    newItem2:
      "I-link ang mga suskripsyon sa naka-iskedyul na transaksyon at pockets para sa awtomatikong pagsubaybay.",
    newItem3:
      "Matutunan kung paano pamahalaan ang mga suskripsyon gamit ang interactive na sunod-sunod na gabay.",
    improveItem1:
      "Tingnan ang pinakabagong balanse at listahan ng transaksyon sa itaas ng mga detalye ng account.",
    improveItem2:
      "Ipakita ang kumpletong halaga at kabuuang pinansyal sa loob ng mga ulat ng Net Worth.",
    improveItem3:
      "Magdagdag ng mabilisang gabay at help popups para sa backup at sync cards ng Google Drive.",
    improveItem4:
      "Ihiwalay ang mga suskripsyon sa limitasyon ng libreng bilang ng mga naka-iskedyul na transaksyon.",
    improveItem5:
      "Ipakita lamang ang mensahe ng developer pagkatapos magtala ng mga regular na transaksyon.",
    improveItem6:
      "Gawing mas maayos ang mga walkthrough tour gamit ang pare-parehong disenyo sa lahat ng screen.",
    improveItem7:
      "I-explore ang mga screen at form sa sariling oras gamit ang mga tour button sa halip na mga biglaang popup.",
    fixItem1:
      "Ayusin ang mga error sa Google Drive sync at database kapag nagpapalit ng nakakonektang account.",
    fixItem2:
      "Ipakita ang tumpak na status ng sync na direktang na-verify sa mga file sa Google Drive.",
    fixItem3:
      "Ayusin ang pag-render ng mga nakatagong modal upang mapanatiling mabilis at maayos ang pag-navigate.",
    fixItem4:
      "I-adjust ang pwesto ng notification toast upang hindi matakpan ang mga pindutan sa screen.",
  },
  v162: {
    date: "Nobyembre 16, 2026",
    improveItem1:
      "Gawing mas maayos ang privacy settings sa pamamagitan ng pag-alis ng paulit-ulit na paglalarawan.",
    improveItem2:
      "Magdagdag ng daan-daang nakaka-inspire na kasabihan tungkol sa cash flow, liquidity, at motibasyon sa pananalapi.",
    fixItem1:
      "Ayusin ang isyu kung saan maaaring mabigo ang pag-reset ng lahat ng data sa mga account na may dating tala.",
    fixItem2:
      "Ayusin ang mga pindutan ng duplicate at delete na sumisilip sa likod ng mga card ng transaksyon.",
  },
  v161: {
    date: "Nobyembre 15, 2026",
    fixItem1:
      "Ayusin ang isyu kung saan maaaring biglang magsara ang app pagkabukas matapos ang bagong install.",
  },
  v160: {
    date: "Nobyembre 15, 2026",
    newItem1:
      "Magdagdag ng mga kontrol sa anonymous analytics at crash reporting upang mapanatiling mabilis at maaasahan ang Kaizen.",
    improveItem1:
      "Pagandahin ang katatagan ng app gamit ang awtomatikong pagtuklas ng error at bilis ng pagtugon.",
  },
  v151: {
    date: "Nobyembre 15, 2026",
    improveItem1:
      "Pakinisin ang mga layout ng screen at pagbutihin ang scrolling sa Mga Badyet, Kategorya, Kalendaryo, at Layunin.",
  },
  v150: {
    date: "Nobyembre 10, 2026",
    newItem1:
      "Mag-import ng mga account at kasaysayan ng transaksyon mula sa mga CSV file na may gabay sa pagtutugma.",
    newItem2:
      "Suriin ang mga balanse, maghanap ng magkakaparehong tala, at gumawa ng safety backup bago mag-import.",
    newItem3:
      "I-download ang mga halimbawang CSV template nang direkta sa iyong device para sa madaling pag-format.",
    newItem4:
      "Magdagdag ng paunang pag-post upang maitala nang maaga ang mga nakaiskedyul na transaksyon patungo sa susunod na siklo.",
    newItem5:
      "Magdagdag ng mga interactive na walkthrough tour para sa Credit Cards at Reports upang galugarin ang mga feature at chart.",
    improveItem1:
      "Palawakin ang Net Worth gamit ang full-screen inspector, 7-araw at taunang view, mga tooltip, at filter ng taon.",
    improveItem2:
      "Pabutihin ang mga walkthrough tour gamit ang matingkad na buttons, malinaw na Skip option, at maayos na hakbang.",
    improveItem3:
      "Gawing mas simple ang pagtala ng transaksyon gamit ang pinag-isang petsa at oras, at pinadaling transfer options.",
    improveItem4:
      "Pahusayin ang mga filter ng transaksyon gamit ang multi-select label dropdown at madaling ma-access na Clear All button.",
    improveItem5:
      "Magdagdag ng tap-to-reverse sorting na may skeleton loading, return-to-top button, at bilugang swipe action cards.",
    improveItem6:
      "Pahusayin ang Credit Cards gamit ang mga filter ng cutoff date, review ng aktibidad, at maayos na mga setting.",
    improveItem7:
      "Buksan ang mga detalye ng account mula sa dashboard at panatilihing nakikita ang balanse habang nag-e-edit.",
    improveItem8:
      "Magpakita ng toast notification at panatilihing nakikita ang halaga kapag nag-e-edit ng mga iskedyul.",
    improveItem9:
      "Gawing mas maayos ang privacy button sa itaas na may interactive na loading indicator.",
    improveItem10:
      "Gawing mas simple ang Settings, i-standardize ang mga kumpirmasyon, at kumpirmahin ang pag-reset sa pag-type ng RESET.",
    improveItem11:
      "I-toggle ang expanded o collapsed view ng account groups at itakda ang iyong default na nais sa Settings.",
    improveItem12:
      "Gumawa ng mga custom hex color sa Theme Studio na may maayos at magkatugmang swatches sa bawat screen.",
    improveItem13:
      "Gawing mas maayos ang Google Drive connection gamit ang disconnect chip, skeleton loader, at backup toast feedback.",
    improveItem14:
      "Magdagdag ng mga arrow button, floating scroll indicator, at makikinis na animation sa mga switch.",
    improveItem15:
      "Gawing simpleng flat line ang divider sa sidebar search na may indicator para sa aktibong screen.",
    improveItem16:
      "I-standardize ang mga help at info icon sa lahat ng screen at magpakita ng count badges sa mga budget chip.",
    improveItem17:
      "Ilagay ang field ng tala sa ilalim ng pamagat ng goal at magpakita ng kumpirmasyon sa unsaved category changes.",
    improveItem18:
      "Ayusin ang ayos ng SQLite Monitor at magpakita ng progress modal habang isinasagawa ang database vacuuming.",
    fixItem1:
      "Siguraduhing ganap na itinatago ng privacy mode ang mga balanse, paggamit ng credit card, at mga numero ng ulat.",
    fixItem2:
      "Panatilihing nakikita ang mga halaga kapag sinusuri ang mga statement ng credit card kahit naka-on ang privacy mode.",
    fixItem3:
      "Ayusin ang mga gabay sa walkthrough upang hindi magpatong-patong ang mga button o mag-trigger ng maling tour.",
    fixItem4:
      "Pigilan ang app lock habang pumipili ng larawan o nagbabahagi ng file, at panatilihing naka-lock ang version history.",
    fixItem5:
      "Pabilisin ang paglipat ng screen at alisin ang pagka-freeze kapag nagpapalit ng tab, petsa, wika, o tema.",
    fixItem6:
      "Ayusin ang biglaang pagsasara ng app kapag binubuksan ang Reports at tiyaking mabilis bumukas ang mga form.",
    fixItem7:
      "Pigilan ang error sa pagpapalit ng uri ng transfer sa mga transaksyon at ayusin ang shortcut sa Top Spending.",
    fixItem8:
      "Panatilihing nakikita ang mga input field ng kulay at hex code sa ibabaw ng virtual keyboard.",
    fixItem9:
      "Ayusin ang pagpili ng buwan sa net worth chart at kulayan ang growth chart ayon sa pagtaas o pagbaba.",
    fixItem10:
      "Ayusin ang pagpapalit ng Google Drive account para awtomatikong mag-relink at linawin ang gabay sa backup.",
    fixItem11:
      "Ayusin ang animation ng mga toggle switch at ihanay ang mga switch sa dashboard at mga setting.",
    fixItem12:
      "Ayusin ang layout spacing, border overlap, at padding sa mga chart card, developer note, at form ng pera.",
  },
  v140: {
    date: "Nobyembre 5, 2026",
    newItem1:
      "Alugin ang iyong telepono para mabilisang buksan ang Chat kay Kai o pagtatala, may setting sa Gestures.",
    newItem2:
      "I-toggle ang positibo o negatibong halaga sa mga schedule upang madaling maitala ang mga refund at adjustment sa kita.",
    newItem3:
      "Iwasan ang aksidenteng pagkawala ng datos sa mga form gamit ang paalala kapag may hindi pa nai-save na pagbabago.",
    newItem4:
      "Mabilis na itago ang mga balanse at halaga sa buong app sa isang pindot lang sa stealth eye toggle.",
    newItem5:
      "I-customize ang vibration feedback at tunog kapag nagtatala ng transaksyon o gumagamit ng calculator.",
    newItem6:
      "Mabilis na kopyahin o burahin ang transaksyon sa pamamagitan ng pag-swipe pakaliwa sa talaan upang makita ang mga aksyon.",
    improveItem1:
      "I-customize ang background at kulay ng text ng daily quote sa dashboard o i-reset sa default.",
    improveItem2:
      "Ilagay ang mga kulay ng tala sa itaas ng pamagat para madaling makita at mapalitan.",
    improveItem3:
      "Panatilihing laging aktibo ang Pagbati at Petsa sa dashboard habang malayang inaayos ang ibang card.",
    improveItem4:
      "Gawing mas simple ang paggawa ng pockets sa pamamagitan ng pag-alis ng hindi ginagamit na target amount.",
    improveItem5:
      "Paganahin ang Quick Date pills (Ngayon, Kahapon, Kalendaryo) o klasikong petsa sa pagtala ng transaksyon.",
    improveItem6:
      "Isaayos ang Settings sa malinaw at madaling puntahang mga grupo para sa mas mabilis na pag-navigate.",
    improveItem7:
      "Magpakita ng malilinaw na empty states na may aksyong pindutan sa mga layunin at talaan.",
    improveItem8:
      "Direktang pumunta sa mga tumutugmang tala at prefilled filter kapag pumipindot sa mga resulta ng paghahanap.",
    fixItem1:
      "Ayusin ang mga icon at teksto sa dashboard na nagiging mahirap basahin kapag gumagamit ng sariling kulay.",
    fixItem2:
      "Ayusin ang mga pindutan sa ibaba ng tablet sidebar na natatakpan kapag naka-enable ang three-button navigation.",
    fixItem3:
      "Ayusin ang nawawalang salin sa Filipino at Espanyol sa mga kamakailang transaksyon ng dashboard.",
    fixItem4:
      "Siguraduhing ganap na naitatago ng stealth mode ang mga kabuuang bilang sa ledger, balance sheet, at tsart.",
    fixItem5:
      "Ayusin ang pull-to-refresh na hindi gumagana sa talaan ng mga transaksyon.",
  },
  v130: {
    date: "Nobyembre 2, 2026",
    newItem1:
      "Gumawa ng sarili mong kombinasyon ng kulay sa bagong Custom Theme Studio.",
    newItem2:
      "I-customize ang ayos ng Home screen gamit ang bagong Cashflow, Accounts, at Top Spending card.",
    newItem3:
      "Magdagdag ng Quick Actions card sa iyong Home screen at timplahin ang custom na kulay gamit ang visual shade picker.",
    newItem4:
      "Makatanggap ng abiso sa loob ng app upang madaling ma-download at mailapat ang mga bagong update mula sa Google Play.",
    improveItem1:
      "Magdagdag ng mga bagong tinted light at dark theme preset at i-sync ang napiling tema sa iyong mga device.",
    improveItem2:
      "Ipakita ang arawang net total at aktibong filter chips sa screen ng Mga Transaksyon.",
    improveItem3:
      "Direktang buksan ang mga kaugnay na transaksyon mula sa mga card sa Dashboard, Badyet, at Layunin.",
    improveItem4:
      "Ipakita kung saan ginagamit ang mga kulay ng tema at pumili mula sa iyong mga naka-save na kulay.",
    improveItem5:
      "Pag-isahin ang mga swatch ng kulay sa Custom Theme Studio at mga setting gamit ang iisang palette.",
    improveItem6:
      "Gawing mas malinaw ang mga kulay ng icon sa settings para sa pangunahing aksyon at espesyal na tampok.",
    improveItem7:
      "Isaayos ang mga screen ng format ng pera gamit ang on-demand na tulong at mas malinis na mga opsyon.",
    fixItem1:
      "Ayusin ang nagkakapatong na mga badge at napuputol na teksto sa navigation menu at mga card.",
    fixItem2:
      "Ayusin ang bilis at katatagan sa pagbukas ng app at mga screen.",
    fixItem3:
      "Inayos ang Quick Actions sa Home na nagbubukas ng Gastos sa halip na Kita o Paglilipat.",
    fixItem4:
      "Pigilan ang pag-scroll ng screen habang inihahanda o ipinapakita ang gabay sa unang paggamit.",
    fixItem5:
      "Ayusin ang isyu kung saan hindi makagawa o makapag-save ng Grupo ng Pondo ang mga datihang user.",
    fixItem6:
      "Ayusin ang paglabas ng pulang kulay kapag pumipili ng puti o neutral na kulay sa Custom Theme Studio.",
    fixItem7:
      "Ayusin ang mga pindutan at listahan ng pagpipilian na natatakpan ng navigation bar ng telepono.",
  },
  v121: {
    date: "Oktubre 28, 2026",
    newItem1:
      "Pumili sa pagitan ng Suriin Muna o Awtomatikong Pag-save sa Chat with Kai.",
    improveItem1:
      "Tingnan ang bersyon ng app at status ng plano sa seksyon ng Tungkol sa App sa settings.",
    improveItem2:
      "Pinasimple ang mga form ng account at transaksyon gamit ang mas malinis at minimalist na disenyo.",
    improveItem3:
      "Gawing mas simple ang mga setting, kategorya, at dashboard card para sa mas malinis na layout.",
    improveItem4:
      "Pinasimple ang Quick Search, mga form, at mga screen ng backup at seguridad para sa mas malinis na karanasan.",
    fixItem1:
      "Panatilihin ang piniling positibo o negatibong senyales kapag nagtatala ng mga refund o bawas sa kita.",
    fixItem2:
      "Agad na i-update ang draft card sa chat pagkatapos i-edit at i-save sa form.",
    fixItem3:
      "Gawing negatibo ang senyales para sa mga pananagutan at positibo para sa mga ari-arian kapag zero ang panimulang balanse.",
  },
  v120: {
    date: "Oktubre 27, 2026",
    newItem1:
      "Makisabay kay Kai para mabilis na magtala ng mga gastos, transaksyon, at magtanong tungkol sa pananalapi.",
    newItem2:
      "Tingnan ang iyong mga balanse at pananalapi mula mismo sa home screen ng iyong telepono.",
    newItem3:
      "Ayusin at pamahalaan ang iyong mga madalas na tindahan at binabayaran sa isang lugar.",
    improveItem1:
      "Turuan si Kai ng iyong mga paboritong keyword at pumili ng mga kategorya sa mismong usapan.",
    improveItem2:
      "Dumiretso sa mga paglilipat, ulat, at AI chat mula sa Quick Search.",
    improveItem3:
      'Pindutin ang "Laktawan muna" sa mga pagdiriwang ng layunin at badyet upang makabalik agad sa dashboard.',
    fixItem1:
      "Masiyahan sa mas mabilis at maayos na pag-scroll habang tinitingnan ang kasaysayan ng transaksyon.",
    fixItem2:
      "Inayos ang teksto ng pindutan at mga mensahe ng pagbati sa Ingles, Espanyol, at Filipino.",
    fixItem3:
      "Gamitin ang iyong default na account para sa gastos o kita sa Chat kapag walang binanggit na account.",
    fixItem4:
      "Tamang halaga sa Chat para sa Japanese Yen, Korean Won, at zero-decimal currencies.",
    fixItem5:
      "Maaari nang palitan ang currency ng savings goal at itugma sa mga konektadong account.",
  },
  v111: {
    date: "Oktubre 26, 2026",
    quickActionsItem1:
      "Ipakita ang mga limitasyon ng libreng plano kapag ginagamit ang mga quick action button sa dashboard.",
  },
  v110: {
    date: "Oktubre 25, 2026",
    searchItem1:
      "Magdagdag ng Mabilisang Paghahanap upang madaling mahanap at mapuntahan ang mga screen, setting, at aksyon.",
    updateItem1:
      "Pinalitan ang Ano ang Bago ng Kasaysayan ng Bersyon at ipinapakita na ang lahat ng nakaraang update sa isang listahan.",
  },
  v100: {
    date: "Oktubre 24, 2026",
    title: "Maligayang pagdating sa Kaizen Finance",
    accountsItem1:
      "Subaybayan ang pera, bank account, credit card, at ipon gamit ang running balance.",
    accountsItem2:
      "Maglipat ng pera sa pagitan ng iyong mga account nang may awtomatikong update sa balanse.",
    transactionsItem1:
      "Mabilis na magtala ng kita at gastos gamit ang mga kategorya, tala, at custom fields.",
    transactionsItem2:
      "Mag-attach ng mga larawan ng resibo at mag-filter ng mga transaksyon ayon sa petsa o account.",
    calendarItem1:
      "Tingnan ang kabuuang gastos bawat araw at mga darating na bayarin sa kalendaryo.",
    calendarItem2: "Inayos ang mga bug kapag pumipili ng petsa.",
    budgetsItem1:
      "Magtakda ng buwanang limitasyon sa gastos bawat kategorya upang maiwasan ang labis na paggastos.",
    budgetsItem2:
      "Kumuha ng visual na progress bar at mga babala bago ka lumampas sa badyet.",
    scheduledItem1:
      "Mag-set up ng mga paulit-ulit na bayarin, subscription, at sahod na may paalala sa takdang petsa.",
    creditCardsItem1:
      "Subaybayan ang billing cycle, takdang petsa ng bayad, credit limit, at paggamit ng credit card.",
    goalsItem1:
      "Magtakda ng mga layunin sa pag-iipon at subaybayan ang iyong pag-usad habang nag-iipon.",
    reportsItem1:
      "Tingnan ang malinaw na mga tsart at visual na ulat ng iyong mga gawi sa paggastos at net worth.",
    securityItem1:
      "100% offline-first — mananatiling pribado sa iyong device ang lahat ng datos sa pananalapi.",
    securityItem2:
      "I-lock ang app gamit ang iyong fingerprint, Face ID, o PIN.",
    backupItem1:
      "Ligtas na mag-export at mag-import ng mga backup file o mag-sync sa Google Drive.",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["versionHistory"]>;
