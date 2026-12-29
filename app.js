(() => {
  "use strict";
  const { assessment, AREAS, scope, checklist, problems, securityTxt, calendar, policy, reports, userNotices, advisories, plan, declarations, support, supportTexts, userInformation, saveAnswers, openAnswers, DUTIES, LATER, DEADLINES, LAW, SOURCES, GLOSSARY } = globalThis.resilkit;

  const T = {
    en: {
      pageTitle: "EU Cyber Resilience Act check | resilkit",
      title: "Is your company ready for the EU Cyber Resilience Act?",
      intro: "Answer a few questions. You get a to-do list, a draft disclosure policy and a security.txt file.",
      privacy: "Your answers stay in this tab. They are not sent or stored, and they are gone when you close the page. The web version is hosted by GitHub, which logs the IP address of every visitor.",
      keep: "To go on another day, save your answers to a file on your own device and open it here again. The file is read in your browser and is not sent anywhere.",
      keepSave: "Save my answers", keepOpen: "Open saved answers",
      keepOpened: (day, ignored) => `The saved answers${day ? ` of ${day}` : ""} are open.${ignored ? ` ${ignored} ${ignored === 1 ? "entry" : "entries"} of the file did not fit this version of the page and ${ignored === 1 ? "was" : "were"} left out.` : ""}`,
      keepError: { broken: "This file cannot be read. Your answers on the page are unchanged.", foreign: "This is not a file of saved answers from this page. Your answers on the page are unchanged.", newer: "This file comes from a newer version of the page. Reload the page and try again. Your answers on the page are unchanged." },
      version: "Version",
      steps: ["Product", "Current state", "Result", "Files"], step1: "Your product", step2: "What you already have", step3: "For the policy and security.txt",
      step3hint: "The two files are created as soon as these fields are complete.",
      stepsLabel: "Steps", next: "Continue", back: "Back", toResult: "See the result", toFiles: "Create the two files", create: "Create the files",
      unanswered: (n) => `Not answered yet: ${n}. You can still continue; they are listed as "Not answered".`,
      progress: (n, total, name) => `Step ${n} of ${total} · ${name}`, why: "Why?", tasks: "What is coming up", allDone: "You answered yes to all of these.",
      optional: "Optional", optionalTitle: "Disclosure policy and security.txt", optionalText: "Turn your contact details into two ready files. You can skip this.",
      done: (n) => `Done (${n})`, placedTitle: "Already on sale?", noReportTitle: "What needs no report?",
      errors: { required: "Fill in this field.", email: "Enter an email address, like security@example.com.", url: "Enter an address that starts with https://.", days: "Enter a whole number from 1 to 999." },
      areaQ: "Is the core function of your product in one of these areas?", areaHelp: "Count the core function only. An accounting app with a built-in VPN feature is not a VPN product.",
      productQ: "Which one?", productHelp: "Choose the one closest to the core function of your product.", noArea: "None of these areas", noProduct: "None of these", change: "Change",
      assessTitle: "Who can assess the product?", chosen: "Your choice:",
      stewards: "Your duties as a steward", stewardsWhen: "They apply from 11 December 2027, the reports too (Art. 71(2)), and only when you are a steward of this software. The law text decides.", stewardsSource: "The Commission about the date",
      stewardsNote: "With only non-technical support, such as money, you do not have to report (Commission guidance, point 80). For the reports ENISA names the same deadlines as for a manufacturer: 24 hours, 72 hours and a final report. If you also sell a paid edition, you are its manufacturer and can be the steward of the free one (point 53): answer again as software for the paid edition. A not-for-profit organisation that uses all earnings after costs for its not-for-profit goals can still be a steward when the software earns money (points 66 and 77). The guidance is not binding.",
      yes: "Yes", no: "No", unsure: "Not sure", show: "Show the result", scopeTitle: "Does the law apply to you?",
      in: "Probably yes", out: "Probably no", unclear: "It depends",
      now: "Required now (since 11 September 2026)", 2027: "Required from 11 December 2027", good: "Recommended",
      state: { yes: "You have this", no: "To do", unsure: "Find out", open: "Not answered" },
      placed: {
        software: [
          "A version of your software that was first offered in the EU before 11 December 2027 only has the reporting duty, also when people download it later. Updates do not change this as long as they are not a substantial modification (Art. 69). A version for another operating system counts as its own product.",
          "An update can be substantial when it changes what the product is for, or when it brings a risk that your risk assessment did not cover: a new way in, a new kind of attack, an attack that becomes easier, or more damage when one succeeds. An update that only closes a flaw is generally not substantial. A new \"remember me\" login that stores access tokens can be. After a substantial modification from 11 December 2027 on, the other duties apply to the changed parts, or to the whole product if the change harms its security as a whole.",
        ],
        device: [
          "For devices each unit counts, not the model. Units first supplied in the EU before 11 December 2027 only have the reporting duty, unless they are substantially modified on or after that date (Art. 69). Units supplied from that date have all duties, also when the model is older. An older design can stay as it is if your risk assessment shows that it is secure enough; the technical file, the declaration of conformity and the CE mark are still needed.",
        ],
      },
      placedSource: "The reporting duty continues after support ends. The explanation above follows the Commission's guidance, which is not binding. In case of doubt, ask a lawyer.", guidance: "Commission guidance C/2026/6013",
      help: "Where small companies can get help", helpIntro: "EU countries must help micro and small companies with this law where appropriate, for example with training and answers to questions (Art. 33(1)). What exists is different in each country. If your company is outside the EU, ask first whether you can use it. These are official or EU-funded offers that we found and opened on 26 December 2026; there may be more.",
      helpUse: {
        commission: "the Commission's page for small companies, with its guidance and the projects that the EU pays for",
        model: "a table from ENISA to check how well prepared you are (in English)",
        playbook: "ENISA's guide for small companies on building secure products (in English)",
        reports: "questions about ENISA's reporting platform; the address of the helpdesk is at the end of the page. For the reporting duty itself, the national teams (CSIRTs) must help manufacturers too, above all small ones (Art. 17(6))",
        fi: "Finland: a form for questions about this law, also in English",
        nl: "Netherlands: phone number and form for questions, at the end of the page",
        es: "Spain: email address for technical questions about this law and the platform",
        secure: "a grant that micro, small and medium-sized companies can apply for: it pays half of the costs of a project to meet this law, up to 30,000 euros. Only for companies established in the EU or the EEA whose beneficial owner is a citizen of one of these countries, with more conditions. Apply by 29 January 2027",
      },
      later: "If something changes later (from 11 December 2027)",
      card: "Reporting card", cardIntro: "For a vulnerability that attackers are using, or a severe incident that affects or could affect the security of your product (for example malicious code in an update). The clock starts when you become aware of it.",
      srp: "Report here: ENISA Single Reporting Platform", where: "The report goes to one national team (CSIRT), in the country of your main establishment in the EU. If you have none, choose the country of your authorised representative, otherwise of your importer, then of your distributor, then the one with most users (Art. 14(7)).",
      small: "Micro and small enterprises are not fined for missing the 24-hour deadline (Art. 64(10)), but the duty to report stays. They can still be fined for the later reports or other breaches. Medium-sized companies have no such exception.",
      aware: "When are you \"aware\"? Not automatically with the first message from a customer or researcher. It is the moment when a first check makes you reasonably certain that attackers have used the flaw in your product, or that a severe incident has happened. Start this check immediately and do not delay it. Sometimes it is clear from the start; then the 24 hours are already running.",
      noReport: "No report is needed for a flaw that nobody has exploited as far as you know, or for a flaw in a third-party component that cannot be or has not been exploited in your product, even if attackers use it elsewhere. The same goes for exploitation you already knew about before 11 September 2026. But if you only knew the flaw then and learn later that attackers use it, you must report it. This is about flaws only: a severe incident, such as malicious code in your update, can need a report even if no flaw was exploited (Art. 14(5)). Where no report is needed, you can still report voluntarily to a national CSIRT or to ENISA (Art. 15), but ENISA's platform did not take such reports yet on 17 November 2026:", voluntaryLink: "questions about the platform, number 27",
      stillFix: "Do not ignore such flaws. For products supplied from 11 December 2027 you must fix them during the support period, and if the flaw is in a component, tell whoever makes or maintains it (Art. 13(6), Annex I Part II (2)). You do not have to tell them if you can confirm that they already know, or if nobody maintains it any more.",
      awareSource: "The explanations of when the clock starts and what needs no report follow the Commission's guidance, which is not binding:", awareLink: "C/2026/6013, points 213-218, 223 and 225",
      plan: "Plan for your team", planHint: "One page that says who does what, from the first message to the final report. Print it, because the computers may be the problem, and fill in names and phone numbers by hand. Try it once with an invented case.",
      planOpen: "Show the plan", planPrint: "Print the plan",
      drafts: "Drafts for your reports", draftsHint: "Copy a draft, fill in the parts in [brackets] and paste them into the fields of the ENISA platform. The drafts are in English, like the platform, and use the names of its fields. A * marks what the form requires at that step. The law also asks for the points marked \"where available\" or \"where applicable\", although the form may leave them optional. Nothing is sent from here. Do not wait for missing details: send what you know in time and add to it later. For each case the platform takes the early warning first, then the 72-hour notification, then the final report.",
      platformTitle: "Platform shows \"overdue\" or is down?",
      overdue: "The legal deadline of the 72-hour notification counts from the moment you became aware (Art. 14(2)(b) and 14(4)(b)), not from the counter on the platform. On 17 November 2026 the counter showed a due date 48 hours after you sent the early warning, so a notification could appear as overdue before 72 hours had passed. ENISA plans to change this.",
      unavailable: "If the platform is not available, wait until it is back and then report. In urgent cases you can also contact your CSIRT directly, but you still have to send the report on the platform.", platformLink: "questions about the platform, numbers 25 and 26",
      draftsSource: "Fields as published by ENISA on 21 December 2026; the form can change:", draftsLink: "glossary of the platform",
      draftKind: { vulnerability: "Exploited vulnerability", incident: "Severe incident" }, draftStage: { "24h": "early warning, 24 hours", "72h": "notification, 72 hours", final: "final report" },
      notices: "Message to your users", noticesHint: "Tell the affected users, and where appropriate all users, what happened and what they can do (Art. 14(8)). Do this first for those affected. If you do not do it in time, the CSIRT may inform them itself. Do not publish details that help attackers. Nothing is sent from here.",
      noticesSource: "It need not all be public at once: details may be limited to the users concerned, above all in sensitive environments. This follows the Commission's guidance, which is not binding:", noticesLink: "C/2026/6013, points 219-221",
      noticeLang: { en: "Message in English", tr: "Message in Turkish" },
      advisories: "Advisory for a fixed flaw", advisoriesHint: "The message above is for a flaw that attackers use or a severe incident, even if there is no fix yet. This one is for every flaw you fix: publish it once the security update is available. A flaw that attackers used can need both. The advisory is required from 11 December 2027 (Annex I Part II (4)). Updates that fix security problems also need a message that tells users what to do (Annex I Part II (8)).",
      advisoriesWait: "Publishing may wait only in duly justified cases, if you consider its security risks greater than its security benefits, and only until users have had the possibility to install the update (Annex I Part II (4)). ENISA recommends also offering the advisory in CSAF, a format that programs can read, where feasible. A free editor for it:",
      advisoryLang: { en: "Advisory in English", tr: "Advisory in Turkish" },
      files: "Your files",
      declarations: "Later: EU declaration of conformity",
      declarationsHint: "From 11 December 2027 a product needs this declaration before you put it on the EU market (Art. 13(12)). It comes after the conformity assessment and the technical file. So these are only drafts, and they do not show that your product complies.",
      declarationsKeep: "Give a copy with the product, or the simplified one with the exact internet address of the full one (Art. 13(20)). Update it when needed. Keep it for the authorities for at least 10 years after the product is placed on the market, or for the support period if that is longer (Art. 13(13)). One declaration covers all EU laws that ask for one (Art. 28(3)). The drafts are in English; each EU country decides which languages it requires (Art. 28(2)).",
      declarationKind: { full: "Draft: full declaration", simple: "Draft: simplified declaration" },
      ce: "Last: the CE mark",
      ceWhen: "Put it on only after the assessment has shown that the product and your processes comply and the declaration is drawn up, and before you place the product on the EU market (Art. 13(12), 30(3)). This law asks for it from 11 December 2027. Other EU laws may already ask for it; the one mark then stands for all of them (Art. 30(5)).",
      cePlace: {
        software: "Software needs it too. Put it on the EU declaration of conformity or on the website of the product. On the website, consumers must be able to reach the section with the mark easily and directly (Art. 30(1)).",
        device: "On a device, the mark has to be visible, legible and permanent. If that is not possible or not suitable because of the kind of product, put it on the packaging and on the EU declaration of conformity (Art. 30(1)). The mark is normally at least 5 mm high (Regulation (EC) No 765/2008, Annex II). Where the nature of the product calls for it, it may be lower, as long as it stays visible and legible (Art. 30(2)).",
      },
      ceBody: "If a notified body is involved in the assessment through full quality assurance (module H), its number follows the mark (Art. 30(4)).", ceLink: "The mark and its exact shape, from the Commission",
      risk: "Risk assessment (optional)", riskHint: "From 11 December 2027 a manufacturer must assess the cybersecurity risks of the product, write the assessment down and keep it in the technical file (Art. 13(2)-(4)). The questions follow what the law wants in it. You get a draft in which every open point is marked. The page does not judge your answers: whether a requirement is met, only you can say.",
      riskPart: ["The product and its use", "The risks", "The 13 security requirements (Annex I Part I (2))", "Risks that no point above answers", "How flaws are handled (Annex I Part II)"],
      riskProduct: "Product, with the version or model", riskYears: "Expected time in use, in years", riskFromSupport: "Empty: the answer from the support period above is used.",
      riskText: {
        riskPurpose: ["Intended purpose", "Who uses the product, and for what?"],
        riskUse: ["Reasonably foreseeable use", "How will people probably use it in practice, also in ways that you did not intend?"],
        riskWhere: ["Conditions of use", "Where does it run? For example at home, in an office network, on the open internet."],
        riskAssets: ["What has to be protected", "The data and functions that matter, for example passwords, personal data, the control of a device."],
        risks: ["What could go wrong? One risk per line", "Say how it could happen and what it would mean for users and others, also for their health and safety. The draft numbers them R1, R2 and so on."],
        riskOther: ["Which risks are left, and what do you do about each of them?", "The product must reach an appropriate level of cybersecurity based on the risks (Annex I Part I (1))."],
      },
      riskReqHint: "Each applies where it fits the product, on the basis of your risk assessment. For each: does it apply? If yes, how is it met? If not, why not? A requirement that does not apply needs a clear justification (Art. 13(4)).",
      riskApplies: "Applies", riskNot: "Does not apply", riskHow: "How is it met, and which risks does it answer?", riskWhy: "Why does it not apply?",
      riskHandleHint: "These eight points apply to every product, for the whole support period. Say for each how you do it.",
      riskKnown: { 5: "The address of your policy from the fields above is added.", 6: "The contact address from the fields above is added." },
      riskOpen: (n) => (n ? `Still open: ${n} ${n === 1 ? "point" : "points"}. Each is marked OPEN in the draft.` : "No point is open any more. Read every answer again."),
      riskKeep: "Keep the assessment in the technical file and update it as appropriate during the support period (Art. 13(3) and (4)). The draft is a start: writing it does not show that the product complies.",
      techFileLang: { en: "Outline in English", tr: "Outline in Turkish" },
      techFile: "Later: the technical file", techFileHint: "From 11 December 2027 the technical documentation must be ready before a product is placed on the market (Art. 13(12), Art. 31). The outline has the eight points of Annex VII, with what you answered here already in place. The content is yours to write.",
      techFileKeep: "The Commission is to specify a simplified form for micro and small enterprises (Art. 33(5)). On 27 December 2026 it was not published. Once it is, use that form if you choose the simplified way.",
      userInfo: "Later: information for users", userInfoHint: "From 11 December 2027 a product must come with this information, on paper or in electronic form (Art. 13(18)). The draft has the nine points of Annex II. Most of it only you can write.",
      userInfoLang: { en: "Draft in English", tr: "Draft in Turkish" },
      userInfoKeep: "Give it in a language that your users and the authorities understand easily (Art. 13(18)). A Turkish text alone will rarely be enough in the EU: use it to prepare the content, then have it translated. Users need one contact point where they can reach you quickly, also to report security problems. It must be easy to find, and it must let them choose how to reach you, not only through automated tools (Art. 13(17)). Keep the information available for at least 10 years after the product is placed on the market, or for the support period if that is longer (Art. 13(18)).",
      support: "Support period (optional)", supportHint: "Until when do you promise security updates? Two answers give the date. You get a record of the reasons for your technical file and a sentence for buyers.",
      supportStart: "Software: the day this version was first offered in the EU. Small updates keep that day; a substantial modification starts a new one. Device: every unit counts from its own day, so to be safe take the day the last unit of the model goes on the EU market. This follows the Commission's guidance (points 11-15), which is not binding.",
      supportMissing: "Fill in the day and the years (whole years, 1 to 99) to get the date.", supportEnd: (d) => `End of support: ${d}`,
      supportRound: "Counted from that day and taken to the end of the month.",
      supportBefore: "This day is before 11 December 2027: a product placed on the market before that day does not need this period, unless it is substantially modified from that day on (Art. 69(2)).",
      supportShort: "Less than five years is allowed only if the nature of the product means that people use it for less than five years (Art. 13(8), recital 60). This page cannot decide that. Write the reason in the record; without one it must be at least five years.",
      supportFive: "Five years is the minimum, not the standard answer. If people are likely to use the product longer, the period has to be longer (Art. 13(8), recital 60).",
      supportKind: { record: { en: "Record for your file, in English", tr: "Record for your file, in Turkish" }, notice: { en: "Sentence for buyers, in English", tr: "Sentence for buyers, in Turkish" } },
      supportKeep: "Show the date clearly at the time of purchase, at least month and year, and where it applies also on the product, on its packaging or by digital means. When support ends, the product has to tell its users, where that is technically feasible (Art. 13(19)). The date is for one version or model. According to the Commission's guidance (points 128-135, not binding), a substantially modified version needs its own declared period, but the time does not have to start again if the change does not affect how long people use the product.",
      supportOld: "Once you have placed a substantially modified version of your software on the market, you may fix flaws only in that latest version, if users of the earlier ones can move to it free of charge and without extra costs for their hardware or software (Art. 13(10)). The other duties for handling flaws, and the duty to report, stay.",
      policy: "Disclosure policy (draft)", policyHint: "In English, because reports come from everywhere. Read every line and have a lawyer check it before you publish it, above all section 6 (legal notice). The number of days are your own targets, not legal limits.",
      txtHint: "Upload it to /.well-known/security.txt. It expires in 11 months; put the renewal in your calendar.",
      calendar: "Calendar file", calendarHint: "Adds the renewal of security.txt, two weeks before it expires, and 11 December 2027 to your calendar. If you filled in the support period, also a reminder six months before it ends, unless that day has passed.",
      addDates: "Add the dates to your calendar",
      print: "Print or save as PDF", copy: "Copy", copied: "Copied", download: "Download", law: "Law text",
      footer: "This is a guide, not legal advice. Based on Regulation (EU) 2024/2847, the Commission's guidance C/2026/6013, RFC 9116 and ENISA's draft advisory of October 2026. Last checked on 23 December 2026.",
    },
    tr: {
      pageTitle: "AB Siber Dayanıklılık Yasası kontrolü | resilkit",
      title: "Şirketiniz AB Siber Dayanıklılık Yasası'na hazır mı?",
      intro: "Birkaç soruyu cevaplayın. Yapılacaklar listesi, bildirim politikası taslağı ve security.txt dosyası alın.",
      privacy: "Cevaplarınız bu sekmede kalır. Gönderilmez, saklanmaz; sayfayı kapatınca silinir. Web sürümünü GitHub barındırır ve her ziyaretçinin IP adresini kaydeder.",
      keep: "Başka bir gün devam etmek için cevaplarınızı kendi cihazınızda bir dosyaya kaydedin ve o dosyayı burada yeniden açın. Dosya tarayıcınızda okunur, hiçbir yere gönderilmez.",
      keepSave: "Cevaplarımı kaydet", keepOpen: "Kayıtlı cevapları aç",
      keepOpened: (day, ignored) => `${day ? `${day} tarihinde kaydedilen` : "Kayıtlı"} cevaplar açıldı.${ignored ? ` Dosyadaki ${ignored} kayıt sayfanın bu sürümüne uymadığı için alınmadı.` : ""}`,
      keepError: { broken: "Bu dosya okunamıyor. Sayfadaki cevaplarınız değişmedi.", foreign: "Bu, bu sayfadan kaydedilmiş bir cevap dosyası değil. Sayfadaki cevaplarınız değişmedi.", newer: "Bu dosya sayfanın daha yeni bir sürümünden geliyor. Sayfayı yenileyip yeniden deneyin. Sayfadaki cevaplarınız değişmedi." },
      version: "Sürüm",
      steps: ["Ürün", "Mevcut durum", "Sonuç", "Dosyalar"], step1: "Ürününüz", step2: "Şu an neler hazır?", step3: "Politika ve security.txt için bilgiler",
      step3hint: "Bu alanlar tamamlanınca iki dosya oluşturulur.",
      stepsLabel: "Adımlar", next: "Devam et", back: "Geri", toResult: "Sonucu gör", toFiles: "İki dosyayı oluştur", create: "Dosyaları oluştur",
      unanswered: (n) => `Henüz cevaplanmayan: ${n}. Devam edebilirsiniz; listede "Cevaplanmadı" görünür.`,
      progress: (n, total, name) => `Adım ${n}/${total} · ${name}`, why: "Neden?", tasks: "Sırada ne var", allDone: "Bunların hepsine evet dediniz.",
      optional: "İsteğe bağlı", optionalTitle: "Bildirim politikası ve security.txt", optionalText: "İletişim bilgilerinizden iki hazır dosya oluşturun. Bu adımı atlayabilirsiniz.",
      done: (n) => `Tamamlanan (${n})`, placedTitle: "Ürününüz zaten satışta mı?", noReportTitle: "Ne için bildirim gerekmez?",
      errors: { required: "Bu alanı doldurun.", email: "security@example.com gibi bir e-posta adresi yazın.", url: "https:// ile başlayan bir adres yazın.", days: "1 ile 999 arasında bir tam sayı yazın." },
      areaQ: "Ürününüzün asıl işlevi şu alanlardan birinde mi?", areaHelp: "Yalnızca asıl işlevi sayın. İçinde VPN özelliği olan bir muhasebe uygulaması VPN ürünü değildir.",
      productQ: "Hangisi?", productHelp: "Ürününüzün asıl işlevine en yakın olanı seçin.", noArea: "Hiçbiri", noProduct: "Bunların hiçbiri", change: "Değiştir",
      assessTitle: "Kim değerlendirebilir?", chosen: "Seçiminiz:",
      stewards: "Açık kaynak yazılım sorumlusu olarak yükümlülükleriniz", stewardsWhen: "Bildirimler dahil 11 Aralık 2027'den itibaren (Madde 71(2)) ve yalnızca bu yazılımın sorumlusuysanız geçerlidir. Belirleyici olan yasa metnidir.", stewardsSource: "Komisyonun tarihle ilgili sayfası",
      stewardsNote: "Yalnızca para gibi teknik olmayan destek veriyorsanız bildirim yapmanız gerekmez (Komisyon rehberi, 80. nokta). ENISA, bildirimler için üreticilerle aynı süreleri veriyor: 24 saat, 72 saat ve son rapor. Ücretli bir sürüm de satıyorsanız onun üreticisi, ücretsiz sürümün ise sorumlusu olabilirsiniz (53. nokta): ücretli sürüm için soruları yazılım olarak yeniden cevaplayın. Masraflardan sonra kalan bütün gelirini kâr amacı gütmeyen hedefleri için kullanan bir kuruluş, yazılımdan para kazansa da yazılımın sorumlusu olabilir (66. ve 77. nokta). Rehber bağlayıcı değildir.",
      yes: "Evet", no: "Hayır", unsure: "Emin değilim", show: "Sonucu göster", scopeTitle: "Yasa sizi kapsıyor mu?",
      in: "Büyük olasılıkla evet", out: "Büyük olasılıkla hayır", unclear: "Duruma bağlı",
      now: "Şimdi zorunlu (11 Eylül 2026'dan beri)", 2027: "11 Aralık 2027'den itibaren zorunlu", good: "Önerilir",
      state: { yes: "Hazır", no: "Yapılacak", unsure: "Öğrenin", open: "Cevaplanmadı" },
      placed: {
        software: [
          "Yazılımınızın AB'de ilk kez 11 Aralık 2027'den önce sunulan sürümü için, sonradan indirilse bile yalnızca bildirim yükümlülüğü geçerlidir. Güncellemeler, önemli değişiklik sayılmadıkça bunu değiştirmez (Madde 69). Başka bir işletim sistemi için çıkan sürüm ayrı bir ürün sayılır.",
          "Bir güncelleme, ürünün kullanım amacını değiştiriyorsa ya da risk değerlendirmenizde olmayan bir risk getiriyorsa önemli değişiklik sayılabilir: yeni bir giriş yolu, yeni bir saldırı türü, kolaylaşan bir saldırı ya da başarılı bir saldırıda daha büyük zarar. Yalnızca bir açığı kapatan güncelleme genelde böyle sayılmaz. Erişim anahtarlarını cihazda saklayan yeni bir \"beni hatırla\" girişi ise sayılabilir. 11 Aralık 2027'den itibaren yapılan önemli bir değişiklikten sonra diğer yükümlülükler değişen kısımlar için, değişiklik ürünün genel güvenliğini bozuyorsa ürünün tamamı için geçerli olur.",
        ],
        device: [
          "Cihazlarda model değil, her bir ürün ayrı sayılır. AB'de 11 Aralık 2027'den önce piyasaya arz edilen (ilk kez sunulan) cihazlar için, bu tarihten itibaren önemli ölçüde değiştirilmedikçe yalnızca bildirim yükümlülüğü geçerlidir (Madde 69). 11 Aralık 2027'den itibaren arz edilenler için, model eski olsa bile bütün yükümlülükler geçerlidir. Risk değerlendirmeniz yeterince güvenli olduğunu gösteriyorsa eski tasarım aynen kalabilir; teknik dosya, uygunluk beyanı ve CE işareti yine gerekir.",
        ],
      },
      placedSource: "Bildirim yükümlülüğü destek bittikten sonra da sürer. Yukarıdaki açıklama Komisyon'un bağlayıcı olmayan rehberine dayanır. Emin olamadığınız durumda bir hukukçuya sorun.", guidance: "Komisyon rehberi C/2026/6013",
      help: "Küçük şirketler nereden destek alabilir?", helpIntro: "AB ülkeleri, uygun olduğunda mikro ve küçük şirketlere bu yasa konusunda destek vermek zorunda; örneğin eğitimle ve soruları yanıtlayarak (Madde 33(1)). Sunulan destek her ülkede farklı. Şirketiniz AB dışındaysa yararlanıp yararlanamayacağınızı önce sorun. Bunlar 26 Aralık 2026'da bulup açtığımız resmi ya da AB destekli kaynaklar; başkaları da olabilir.",
      helpUse: {
        commission: "Komisyon'un küçük şirketler için sayfası; rehberi ve AB'nin desteklediği projeler (İngilizce)",
        model: "ne kadar hazır olduğunuzu görmek için ENISA'nın değerlendirme tablosu (İngilizce)",
        playbook: "ENISA'nın küçük şirketler için güvenli ürün geliştirme rehberi (İngilizce)",
        reports: "ENISA'nın bildirim platformuyla ilgili sorular; destek adresi sayfanın sonunda (İngilizce). Bildirim yükümlülüğünün kendisi için ulusal ekipler de (CSIRT) üreticilere, özellikle küçük olanlara yardım etmek zorunda (Madde 17(6))",
        fi: "Finlandiya: bu yasayla ilgili sorular için form, İngilizcesi de var",
        nl: "Hollanda: sorular için telefon ve form, sayfanın sonunda (İngilizce)",
        es: "İspanya: bu yasa ve platformla ilgili teknik sorular için e-posta adresi (İngilizce)",
        secure: "mikro, küçük ve orta ölçekli şirketlerin başvurabileceği bir hibe: bu yasaya uymak için yapılan bir projenin masrafının yarısını karşılıyor, en fazla 30.000 avro. Yalnızca AB ya da AEA'da kurulu ve gerçek faydalanıcısı (nihai sahibi) bu ülkelerden birinin vatandaşı olan şirketler için; başka koşulları da var. Son başvuru 29 Ocak 2027 (İngilizce)",
      },
      later: "Sonradan bir şey değişirse (11 Aralık 2027'den itibaren)",
      card: "Bildirim kartı", cardIntro: "Saldırganların kullandığı bir açık ya da ürününüzün güvenliğini etkileyen veya etkileyebilecek ciddi bir olay (örneğin güncellemeye zararlı kod karışması) için. Süre, öğrendiğiniz anda başlar.",
      srp: "Bildirim yeri: ENISA Tek Bildirim Platformu", where: "Bildirim tek bir ulusal ekibe (CSIRT) gider: AB'deki ana merkezinizin bulunduğu ülkeninkine. AB'de merkeziniz yoksa sırasıyla yetkili temsilcinizin, ithalatçınızın, dağıtıcınızın, o da yoksa en çok kullanıcınızın bulunduğu ülkeyi seçin (Madde 14(7)).",
      small: "Mikro ve küçük işletmelere 24 saatlik süreyi kaçırdıkları için ceza kesilmez (Madde 64(10)), ama bildirme yükümlülüğü sürer. Sonraki bildirimler ve diğer ihlaller için ceza kesilebilir. Orta ölçekli şirketler için bu istisna yoktur.",
      aware: "Ne zaman \"öğrenmiş\" sayılırsınız? Müşteriden ya da araştırmacıdan gelen ilk mesajla kendiliğinden değil. İlk kontrolden sonra, saldırganların ürününüzdeki açığı kullandığından ya da ciddi bir olay yaşandığından makul ölçüde emin olduğunuz anda. Bu kontrole hemen başlayın, geciktirmeyin. Bazen durum baştan bellidir; o zaman 24 saat çoktan işlemeye başlamıştır.",
      noReport: "Bildiğiniz kadarıyla kimsenin kullanmadığı bir açık için bildirim gerekmez. Hazır bir bileşendeki açık, saldırganlar onu başka yerde kullansa bile, ürününüzde kötüye kullanılamıyorsa ya da kullanılmadıysa yine gerekmez. Kullanıldığını 11 Eylül 2026'dan önce zaten bildiğiniz açıklar için de gerekmez. O tarihte yalnızca açığı biliyor, kullanıldığını sonradan öğreniyorsanız bildirim gerekir. Bu yalnızca açıklar içindir: güncellemenize zararlı kod karışması gibi ciddi bir olay, hiçbir açık kullanılmamış olsa da bildirim gerektirebilir (Madde 14(5)). Bildirimin gerekmediği durumlarda isterseniz ulusal bir CSIRT'e ya da ENISA'ya gönüllü olarak bildirebilirsiniz (Madde 15), ancak ENISA'nın platformu 17 Kasım 2026'da bu tür bildirimleri henüz almıyordu:", voluntaryLink: "platform hakkında sorular, 27. soru",
      stillFix: "Bu açıkları görmezden gelmeyin. 11 Aralık 2027'den itibaren piyasaya arz edilen ürünlerde bunları destek süresi boyunca kapatmanız zorunludur. Sorun hazır bir bileşenden geliyorsa onu üreten ya da bakımını yapan kişiye de bildirmeniz gerekir (Madde 13(6), Annex I Part II (2)). Açığı zaten bildiklerini doğrulayabiliyorsanız ya da bileşenin bakımını artık kimse yapmıyorsa bu gerekmez.",
      awareSource: "Sürenin ne zaman başladığı ve neyin bildirilmediği, Komisyon'un bağlayıcı olmayan rehberine göre açıklanmıştır:", awareLink: "C/2026/6013, 213-218, 223 ve 225. noktalar",
      plan: "Ekibiniz için plan", planHint: "İlk mesajdan son rapora kadar kimin ne yapacağını gösteren tek sayfa. Yazdırın, çünkü sorun bilgisayarlarda olabilir; adları ve telefonları elle doldurun. Uydurma bir olayla bir kez deneyin.",
      planOpen: "Planı göster", planPrint: "Planı yazdır",
      drafts: "Bildirim taslakları", draftsHint: "Bir taslağı kopyalayın, [köşeli parantez] içindeki yerleri doldurun ve ENISA platformundaki alanlara yapıştırın. Taslaklar, platform gibi İngilizcedir ve oradaki alan adlarını kullanır. * işareti, formun o adımda zorunlu tuttuğu alanları gösterir. Yasa, \"where available\" (bilgi varsa) ve \"where applicable\" (geçerliyse) yazan noktaları da ister; form bunları isteğe bağlı bırakmış olabilir. Buradan hiçbir şey gönderilmez. Eksik ayrıntıları beklemeyin: bildiklerinizi süresinde gönderin, sonra tamamlayın. Platform her olay için önce ilk uyarıyı, sonra 72 saatlik bildirimi, en son da son raporu alır.",
      platformTitle: "Platform \"overdue\" mi gösteriyor ya da açılmıyor mu?",
      overdue: "72 saatlik bildirimin yasal süresi, platformdaki sayaçtan değil, olayı öğrendiğiniz andan başlar (Madde 14(2)(b) ve 14(4)(b)). 17 Kasım 2026'da sayaç, son tarihi ilk uyarıyı gönderdikten 48 saat sonrası olarak gösteriyordu; bu yüzden 72 saat dolmadan bildirim \"overdue\" (gecikmiş) görünebiliyordu. ENISA bunu değiştirmeyi planlıyor.",
      unavailable: "Platforma erişilemiyorsa yeniden açılmasını bekleyip bildirimi o zaman yapın. Acil durumda CSIRT'inize doğrudan da ulaşabilirsiniz, ama bildirimi yine platformdan göndermeniz gerekir.", platformLink: "platform hakkında sorular, 25 ve 26. sorular",
      draftsSource: "Alanlar ENISA'nın 21 Aralık 2026'da yayımladığı hâliyledir; form değişebilir:", draftsLink: "platformun alan sözlüğü",
      draftKind: { vulnerability: "Kullanılan açık", incident: "Ciddi olay" }, draftStage: { "24h": "ilk uyarı, 24 saat", "72h": "bildirim, 72 saat", final: "son rapor" },
      notices: "Kullanıcılarınıza mesaj", noticesHint: "Etkilenen kullanıcılara, gerekiyorsa bütün kullanıcılara ne olduğunu ve ne yapabileceklerini bildirin (Madde 14(8)). Önce etkilenenlere haber verin. Bunu zamanında yapmazsanız CSIRT kullanıcıları kendisi bilgilendirebilir. Saldırganların işine yarayacak ayrıntıları yayımlamayın. Buradan hiçbir şey gönderilmez.",
      noticesSource: "Her şeyin hemen herkese açıklanması gerekmez: ayrıntılar, özellikle hassas ortamlarda, ilgili kullanıcılarla sınırlı tutulabilir. Bu, Komisyon'un bağlayıcı olmayan rehberine dayanır:", noticesLink: "C/2026/6013, 219-221. noktalar",
      noticeLang: { en: "İngilizce mesaj", tr: "Türkçe mesaj" },
      advisories: "Kapatılan açık için duyuru", advisoriesHint: "Yukarıdaki mesaj, saldırganların kullandığı bir açık ya da ciddi bir olay içindir; henüz düzeltme olmasa bile gönderilir. Bu duyuru ise kapattığınız her açık içindir: güvenlik güncellemesi kullanıcılara sunulunca yayımlayın. Saldırganların kullandığı bir açık için ikisi de gerekebilir. Duyuru 11 Aralık 2027'den itibaren zorunludur (Annex I Part II (4)). Güvenlik sorunlarını gideren güncellemelerle birlikte kullanıcıya ne yapacağını söyleyen bir mesaj da gerekir (Annex I Part II (8)).",
      advisoriesWait: "Yayımlamayı yalnızca haklı gerekçesi olan durumlarda, yani güvenlik açısından riskini yararından büyük görüyorsanız erteleyebilirsiniz; o zaman da en fazla kullanıcılar güncellemeyi kurma imkânı bulana kadar (Annex I Part II (4)). ENISA, mümkünse duyuruyu programların okuyabildiği CSAF biçiminde de sunmayı öneriyor. Bunun için ücretsiz bir düzenleyici:",
      advisoryLang: { en: "İngilizce duyuru", tr: "Türkçe duyuru" },
      files: "Dosyalarınız",
      declarations: "Daha sonra: AB uygunluk beyanı",
      declarationsHint: "11 Aralık 2027'den itibaren bir ürünü AB pazarına sunmadan önce bu beyan gerekir (Madde 13(12)). Beyan, uygunluk değerlendirmesinden ve teknik dosyadan sonra hazırlanır. Bu yüzden bunlar yalnızca taslaktır ve ürününüzün yasaya uyduğunu göstermez.",
      declarationsKeep: "Ürünle birlikte beyanın bir kopyasını ya da tam beyanın internet adresini aynen veren kısa beyanı verin (Madde 13(20)). Gerektiğinde güncelleyin. Yetkililer için, ürün piyasaya arz edildikten sonra en az 10 yıl, destek süresi daha uzunsa o süre boyunca saklayın (Madde 13(13)). Beyan isteyen bütün AB yasaları için tek bir beyan hazırlanır (Madde 28(3)). Taslaklar İngilizcedir; hangi dillerin gerektiğini her AB ülkesi kendisi belirler (Madde 28(2)).",
      declarationKind: { full: "Taslak: tam beyan", simple: "Taslak: kısa beyan" },
      ce: "En son: CE işareti",
      ceWhen: "İşareti ancak değerlendirme ürünün ve süreçlerinizin yasaya uyduğunu gösterdikten ve beyan hazırlandıktan sonra, ürünü AB pazarına arz etmeden önce koyun (Madde 13(12), 30(3)). Bu yasa onu 11 Aralık 2027'den itibaren istiyor. Başka AB yasaları şimdiden isteyebilir; bu durumda tek işaret hepsi için geçerlidir (Madde 30(5)).",
      cePlace: {
        software: "Yazılım için de gerekir. İşareti AB uygunluk beyanına ya da ürünün web sitesine koyun. Web sitesinde tüketiciler işaretin bulunduğu bölüme kolayca ve doğrudan ulaşabilmelidir (Madde 30(1)).",
        device: "Cihazda işaret ürünün üzerinde görünür, okunaklı ve kalıcı olmalıdır. Ürünün türü nedeniyle bu mümkün ya da uygun değilse ambalaja ve AB uygunluk beyanına koyun (Madde 30(1)). İşaretin yüksekliği normalde en az 5 mm'dir (765/2008 sayılı Tüzük, Ek II). Ürünün yapısı gerektiriyorsa, görünür ve okunaklı kalmak şartıyla daha küçük olabilir (Madde 30(2)).",
      },
      ceBody: "Uygunluk değerlendirmesinde tam kalite güvencesi (modül H) yoluyla onaylanmış bir kuruluş yer alıyorsa işaretin ardından onun numarası gelir (Madde 30(4)).", ceLink: "İşaret ve tam biçimi, Komisyon'un sayfası (İngilizce)",
      risk: "Risk değerlendirmesi (isteğe bağlı)", riskHint: "11 Aralık 2027'den itibaren üretici, ürünün siber güvenlik risklerini değerlendirmek, bu değerlendirmeyi yazıya dökmek ve teknik dosyada saklamak zorundadır (Madde 13(2)-(4)). Sorular, yasanın bu belgede istediklerini izler. Cevaplanmamış her noktanın işaretlendiği bir taslak alırsınız. Sayfa cevaplarınızı değerlendirmez: bir gerekliliğin karşılanıp karşılanmadığını yalnızca siz söyleyebilirsiniz.",
      riskPart: ["Ürün ve kullanımı", "Riskler", "13 güvenlik gerekliliği (Annex I Part I (2))", "Yukarıdaki hiçbir maddenin karşılamadığı riskler", "Açıklar nasıl ele alınıyor (Annex I Part II)"],
      riskProduct: "Ürün, sürüm ya da modelle birlikte", riskYears: "Beklenen kullanım süresi (yıl)", riskFromSupport: "Boş bırakırsanız yukarıdaki destek süresi bölümündeki cevap kullanılır.",
      riskText: {
        riskPurpose: ["Kullanım amacı", "Ürünü kim, ne için kullanır?"],
        riskUse: ["Makul olarak öngörülebilir kullanım", "İnsanlar ürünü pratikte büyük olasılıkla nasıl kullanacak? Sizin amaçlamadığınız kullanımlar da dahil."],
        riskWhere: ["Kullanım koşulları", "Nerede çalışır? Örneğin evde, ofis ağında, açık internette."],
        riskAssets: ["Korunması gerekenler", "Önemli veriler ve işlevler; örneğin parolalar, kişisel veriler, bir cihazın kontrolü."],
        risks: ["Ne ters gidebilir? Her satıra bir risk", "Nasıl olabileceğini ve kullanıcılar ile başkaları için, sağlıkları ve güvenlikleri dahil, ne anlama geleceğini yazın. Taslak bunları R1, R2 diye numaralar."],
        riskOther: ["Hangi riskler kalıyor ve her biri için ne yapıyorsunuz?", "Ürün, risklere göre uygun düzeyde siber güvenlik sağlamalıdır (Annex I Part I (1))."],
      },
      riskReqHint: "Her biri, risk değerlendirmenize göre ürüne uyduğu yerde geçerlidir. Her biri için: geçerli mi? Geçerliyse nasıl karşılanıyor? Değilse neden? Geçerli olmayan bir gereklilik için açık bir gerekçe gerekir (Madde 13(4)).",
      riskApplies: "Geçerli", riskNot: "Geçerli değil", riskHow: "Nasıl karşılanıyor ve hangi riskleri karşılıyor?", riskWhy: "Neden geçerli değil?",
      riskHandleHint: "Bu sekiz madde her ürün için ve destek süresi boyunca geçerlidir. Her biri için nasıl yaptığınızı yazın.",
      riskKnown: { 5: "Yukarıdaki alanlardan politikanızın adresi eklenir.", 6: "Yukarıdaki alanlardan iletişim adresi eklenir." },
      riskOpen: (n) => (n ? `Cevaplanmamış nokta: ${n}. Her biri taslakta CEVAPSIZ diye işaretli.` : "Cevaplanmamış nokta kalmadı. Her cevabı yeniden okuyun."),
      riskKeep: "Değerlendirmeyi teknik dosyada saklayın ve destek süresi boyunca gerektiğinde güncelleyin (Madde 13(3) ve (4)). Taslak bir başlangıçtır: onu yazmak ürünün yasaya uygun olduğunu göstermez.",
      techFileLang: { en: "İngilizce iskelet", tr: "Türkçe iskelet" },
      techFile: "Daha sonra: teknik dosya", techFileHint: "11 Aralık 2027'den itibaren teknik dosya, ürün piyasaya arz edilmeden önce hazır olmalıdır (Madde 13(12), Madde 31). İskelette Annex VII'nin sekiz maddesi var; burada verdiğiniz cevaplar yerine yazıldı. İçeriği siz yazarsınız.",
      techFileKeep: "Komisyon, mikro ve küçük işletmeler için basitleştirilmiş bir form belirleyecek (Madde 33(5)). 27 Aralık 2026'da henüz yayımlanmamıştı. Yayımlandığında, basitleştirilmiş yolu seçerseniz o formu kullanın.",
      userInfo: "Daha sonra: kullanıcı bilgileri", userInfoHint: "11 Aralık 2027'den itibaren ürünle birlikte bu bilgiler de verilmelidir, kâğıtta ya da elektronik olarak (Madde 13(18)). Taslakta Annex II'nin dokuz maddesi var. Çoğunu yalnızca siz yazabilirsiniz.",
      userInfoLang: { en: "İngilizce taslak", tr: "Türkçe taslak" },
      userInfoKeep: "Bilgileri kullanıcılarınızın ve yetkililerin kolayca anlayacağı bir dilde verin (Madde 13(18)). AB'de yalnızca Türkçe metin çoğu zaman yetmez: onu içeriği hazırlamak için kullanın, sonra çevirtin. Kullanıcıların size hızlıca ulaşabileceği tek bir iletişim noktası olmalı; güvenlik sorunları da oraya bildirilebilmeli. Bu nokta kolay bulunmalı, kullanıcı size nasıl ulaşacağını seçebilmeli ve yalnızca otomatik araçlara bağlı kalmamalı (Madde 13(17)). Bilgileri, ürün piyasaya arz edildikten sonra en az 10 yıl, destek süresi daha uzunsa o süre boyunca erişilebilir tutun (Madde 13(18)).",
      support: "Destek süresi (isteğe bağlı)", supportHint: "Hangi tarihe kadar güvenlik güncellemesi sözü veriyorsunuz? İki cevap tarihi verir. Teknik dosyanız için gerekçe kaydını ve alıcılar için bir cümleyi alırsınız.",
      supportStart: "Yazılım: bu sürümün AB'de ilk sunulduğu gün. Küçük güncellemeler bu günü değiştirmez; önemli bir değişiklik yeni bir gün başlatır. Cihaz: her adet kendi gününden sayılır; bu yüzden güvenli tarafta kalmak için modelin son adedinin AB pazarına arz edildiği günü alın. Bu açıklama Komisyon'un bağlayıcı olmayan rehberine dayanır (11-15. maddeler).",
      supportMissing: "Tarihi görmek için günü ve yılı doldurun (tam yıl, 1 ile 99 arası).", supportEnd: (d) => `Destek bitişi: ${d}`,
      supportRound: "O günden sayılır ve ayın sonuna tamamlanır.",
      supportBefore: "Bu gün 11 Aralık 2027'den önce: o günden önce piyasaya arz edilen ürün için bu süre gerekmez; ürün o günden itibaren önemli ölçüde değiştirilirse gerekir (Madde 69(2)).",
      supportShort: "Beş yıldan kısa süreye yalnızca ürünün yapısı gereği insanlar onu beş yıldan az kullanıyorsa izin var (Madde 13(8), gerekçe 60). Buna bu sayfa karar veremez. Nedenini kayda yazın; neden yoksa süre en az beş yıl olmalıdır.",
      supportFive: "Beş yıl alt sınırdır, standart cevap değildir. İnsanlar ürünü büyük olasılıkla daha uzun kullanacaksa süre de daha uzun olmalıdır (Madde 13(8), gerekçe 60).",
      supportKind: { record: { en: "Dosyanız için kayıt, İngilizce", tr: "Dosyanız için kayıt, Türkçe" }, notice: { en: "Alıcılar için cümle, İngilizce", tr: "Alıcılar için cümle, Türkçe" } },
      supportKeep: "Tarihi satın alma anında açıkça gösterin, en azından ay ve yıl olarak; uygun olduğunda ürünün ya da ambalajının üzerinde veya dijital yolla da gösterin. Destek bittiğinde, teknik olarak mümkünse ürün bunu kullanıcılarına bildirmelidir (Madde 13(19)). Tarih tek bir sürüm ya da model içindir. Komisyon'un rehberine göre (128-135. maddeler, bağlayıcı değil) önemli ölçüde değiştirilmiş bir sürüm için ayrıca süre açıklanmalıdır; ama değişiklik ürünün ne kadar kullanılacağını etkilemiyorsa sürenin baştan başlaması gerekmez.",
      supportOld: "Yazılımınızın önemli ölçüde değiştirilmiş bir sürümünü piyasaya arz ettikten sonra açıkları yalnızca bu son sürümde kapatabilirsiniz; bunun için önceki sürümlerin kullanıcıları ona ücretsiz ve donanım ya da yazılımları için ek masraf olmadan geçebilmelidir (Madde 13(10)). Açıklarla ilgili diğer yükümlülükler ve bildirim yükümlülüğü sürer.",
      policy: "Bildirim politikası (taslak)", policyHint: "Bildirimler her ülkeden gelebileceği için İngilizce. Yayımlamadan önce her satırı okuyun ve özellikle 6. bölümü (legal notice) bir hukukçuya kontrol ettirin. Gün sayıları sizin hedefinizdir, yasal süre değildir.",
      txtHint: "/.well-known/security.txt adresine yükleyin. 11 ay sonra süresi dolar; yenilemeyi takviminize yazın.",
      calendar: "Takvim dosyası", calendarHint: "security.txt yenileme gününü (süresi dolmadan iki hafta önce) ve 11 Aralık 2027'yi takviminize ekler. Destek süresini doldurduysanız bitişinden altı ay önceye bir hatırlatma da ekler; o gün geçtiyse eklemez.",
      addDates: "Tarihleri takvime ekle",
      print: "Yazdır ya da PDF olarak kaydet", copy: "Kopyala", copied: "Kopyalandı", download: "İndir", law: "Yasa metni",
      footer: "Bu bir rehberdir, hukuki danışmanlık değildir. Kaynak: (AB) 2024/2847 sayılı Tüzük, Komisyon'un C/2026/6013 sayılı rehberi, RFC 9116 ve ENISA'nın Ekim 2026 taslak rehberi. Son kontrol: 23 Aralık 2026.",
    },
  };

  const YNU = ["yes", "no", "unsure"];
  const REPORTING = "https://digital-strategy.ec.europa.eu/en/policies/cra-reporting";
  const STEP1 = [
    { id: "eu", q: { en: "Do you offer the product in the EU, paid or free?", tr: "Ürünü AB'de ücretli ya da ücretsiz sunuyor musunuz?" }, options: YNU },
    { id: "kind", q: { en: "What is it?", tr: "Ürün ne?" }, options: [
      ["software", { en: "Software or app that users install", tr: "Kullanıcının kurduğu yazılım ya da uygulama" }],
      ["device", { en: "Device with software in it", tr: "İçinde yazılım olan cihaz" }],
      ["saas", { en: "Only used in the browser", tr: "Yalnızca tarayıcıdan kullanılıyor" }],
      ["oss", { en: "Open source, not commercial", tr: "Açık kaynak, ticari değil" }]] },
    { id: "role", q: { en: "Whose name is on it?", tr: "Üzerinde kimin adı var?" }, options: [
      ["own", { en: "Ours", tr: "Bizim" }], ["reseller", { en: "Another company's; we resell it", tr: "Başka bir şirketin; biz satıyoruz" }],
      ["customer", { en: "Our customer's; we develop it for them", tr: "Müşterimizin; onun için geliştiriyoruz" }]] },
    { id: "sector", q: { en: "Is it a medical, vehicle, aviation, marine or defence product?", tr: "Tıbbi cihaz, araç, havacılık, denizcilik ya da savunma ürünü mü?" }, options: ["yes", "no"] },
  ];
  // asked only after "Open source, not commercial": an organisation behind such a project can have duties of its own (Art. 24)
  const STEWARD = { id: "steward", q: { en: "Does your organisation support the project for the long term, for commercial use?", tr: "Kuruluşunuz projeyi ticari kullanım için uzun süreli destekliyor mu?" }, options: [
    ["yes", { en: "Yes", tr: "Evet" }, { en: "For example a foundation or company that publishes, hosts or steers the project and plays a main role in keeping it alive, while businesses build on it.", tr: "Örneğin projeyi yayımlayan, barındıran ya da yöneten ve yaşamasında ana rolü olan bir vakıf ya da şirket; işletmeler de projeyi kendi ürünlerinde kullanıyor." }],
    ["no", { en: "No", tr: "Hayır" }, { en: "Also when you publish it as a private person, or only give code or money to a project of others.", tr: "Projeyi kişisel olarak yayımlıyorsanız ya da başkalarının projesine yalnızca kod veya para veriyorsanız da bunu seçin." }],
    ["unsure", { en: "Not sure", tr: "Emin değilim" }]] };
  const FIELDS = [
    { id: "company", label: { en: "Company name", tr: "Şirket adı" } },
    { id: "products", label: { en: "Products and versions the policy covers", tr: "Politikanın kapsadığı ürünler ve sürümler" }, hint: "Acme Desktop 3.x, Acme Mobile" },
    { id: "email", label: { en: "Email address for security reports", tr: "Güvenlik bildirimleri için e-posta" }, hint: "security@example.com", type: "email" },
    { id: "formUrl", label: { en: "Address of your report form (optional)", tr: "Bildirim formunuzun adresi (isteğe bağlı)" }, hint: "https://example.com/report", type: "url" },
    { id: "site", label: { en: "Website, starting with https://", tr: "Web sitesi, https:// ile" }, hint: "https://example.com", type: "url" },
    { id: "policyUrl", label: { en: "Address where the policy will be (optional)", tr: "Politikanın yayımlanacağı adres (isteğe bağlı)" }, hint: "https://example.com/security", type: "url" },
    { id: "ackDays", label: { en: "Confirm a report within (days)", tr: "Bildirimi aldığınızı kaç günde yazarsınız?" }, value: "5", days: true },
    { id: "triageDays", label: { en: "First assessment within (days)", tr: "İlk değerlendirme kaç günde?" }, value: "14", days: true },
    { id: "updateDays", label: { en: "Status update every (days)", tr: "Kaç günde bir durum yazarsınız?" }, value: "30", days: true },
    { id: "fixDays", label: { en: "Target for a fix (days)", tr: "Düzeltme hedefi kaç gün?" }, value: "90", days: true },
  ];
  // for the support period; none of them is needed for the files
  const SUPPORT = [
    { id: "supportProduct", label: { en: "Product, with the version or model", tr: "Ürün, sürüm ya da modelle birlikte" }, hint: "Acme Desktop 3.0" },
    { id: "supportFrom", label: { en: "Placed on the EU market on", tr: "AB pazarına arz tarihi" }, type: "date" },
    { id: "supportYears", label: { en: "How many years do you expect people to use it?", tr: "İnsanların ürünü kaç yıl kullanmasını bekliyorsunuz?" }, days: true },
    { id: "supportWhy", label: { en: "Why do you think so? (optional)", tr: "Neden böyle düşünüyorsunuz? (isteğe bağlı)" } },
    { id: "supportSimilar", label: { en: "How long do similar products get updates? (optional)", tr: "Benzer ürünler ne kadar güncelleme alıyor? (isteğe bağlı)" } },
    { id: "supportSystem", label: { en: "How long is the operating system supported? (optional)", tr: "İşletim sistemi ne zamana kadar destekleniyor? (isteğe bağlı)" } },
    { id: "supportParts", label: { en: "How long are the main components supported? (optional)", tr: "Ana bileşenler ne zamana kadar destekleniyor? (isteğe bağlı)" } },
  ];

  const $ = (id) => document.getElementById(id);
  // a link can name the language, as in #tr; nothing else is read from the address or written to it
  const linked = () => /^#(en|tr)$/i.exec(location.hash)?.[1].toLowerCase();
  let lang = linked() ?? ((navigator.language || "").toLowerCase().startsWith("tr") ? "tr" : "en");
  let inAddress = Boolean(linked());
  let step = 1;
  // the question about the area closes to the chosen line after a choice with mouse or touch
  let collapsed = false;
  // fields whose error may be shown: left by the user, or checked with the button
  const touched = new Set();

  // everything typed by the user is added as text, never as HTML
  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }
  const link = (href, text) => el("a", { href, target: "_blank", rel: "noopener noreferrer" }, text);

  const FAQ = "https://www.enisa.europa.eu/topics/product-security/vulnerability-services/eu-incident-response-and-cyber-crisis-management/single-reporting-platform-srp/frequently-asked-questions";
  // official or EU-funded places where small companies can get help; what each one is for is in helpUse
  const HELP = [
    { id: "commission", name: "Cyber Resilience Act: MSMEs", url: "https://digital-strategy.ec.europa.eu/en/policies/cra-msmes" },
    { id: "fi", name: "Traficom", url: "https://eservices.traficom.fi/ContactForms/form/Kyberkestavyyssaadoksen-CRA-yhteydenotto?langid=en" },
    { id: "nl", name: "Business.gov.nl", url: "https://business.gov.nl/amendments/mandatory-cybersecurity-requirements-for-products-cra/" },
    { id: "es", name: "INCIBE-CERT", url: "https://www.incibe.es/en/incibe-cert/about-us/reporting-vulnerabilities-incidents-CRA" },
    { id: "reports", name: "ENISA helpdesk", url: FAQ },
    { id: "model", name: "SME Cyber Resilience Maturity Assessment Model", url: "https://www.enisa.europa.eu/publications/sme-cyber-resilience-maturity-assessment-model" },
    { id: "playbook", name: "Secure by Design and Default Playbook", url: "https://www.enisa.europa.eu/publications/enisa-secure-by-design-and-default-playbook" },
    { id: "secure", name: "SECURE", url: "https://www.secure4sme.eu/cascade-funding/second-open-call" },
  ];
  // the plain HTML of the Official Journal: the only view of EUR-Lex that jumps to an article
  const ARTICLES = "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202402847";

  /** An article reference, linked to the first article or annex it names. */
  function refLink(ref) {
    if (ref.startsWith("RFC")) return el("small", {}, link("https://www.rfc-editor.org/rfc/rfc9116", ref));
    const article = ref.match(/Art\. (\d+)/);
    const annex = ref.match(/Annex ([IVX]+)/);
    const anchor = article ? `#art_${article[1]}` : annex ? `#anx_${annex[1]}` : "";
    return el("small", {}, ref ? link(ARTICLES + anchor, ref) : "");
  }

  function answers() {
    const a = Object.fromEntries(new FormData($("form")));
    a.turkish = a.turkish === "on";
    return a;
  }

  function button(text, onClick, props = {}) {
    const node = el("button", { type: "button", ...props }, text);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  const heading = (text) => el("h2", { tabIndex: -1 }, text);

  function choice(id, question, options, help) {
    const t = T[lang];
    const row = el("div", { className: Array.isArray(options[0]) ? "options radios stacked" : "options radios" });
    for (const option of options) {
      const [value, text, hint] = Array.isArray(option) ? [option[0], option[1][lang], option[2]?.[lang]] : [option, t[option]];
      row.append(el("label", {}, el("input", { type: "radio", name: id, value }), el("span", {}, text, ...(hint ? [el("small", {}, hint)] : []))));
    }
    return el("fieldset", {}, el("legend", {}, question[lang]), ...(help ? [el("p", { className: "hint" }, help)] : []), row);
  }

  function field(f) {
    const input = el("input", { id: f.id, name: f.id, type: f.type || "text", value: f.value || "", placeholder: f.hint || "", autocomplete: "off" });
    if (f.days) input.inputMode = "numeric";
    return el("div", { className: "field" }, el("label", { htmlFor: f.id }, f.label[lang]), input,
      el("p", { className: "error", id: `${f.id}-error`, hidden: true }));
  }

  // {en, tr} of a text that lives in T
  const both = (key) => ({ en: T.en[key], tr: T.tr[key] });

  function classQuestion() {
    const t = T[lang];
    const areas = [...AREAS.map((a) => [a.id, a.name, a.hint]), ["none", both("noArea")], ["unsure", both("unsure")]];
    // "none" first: it is the answer of most products
    areas.unshift(areas.splice(AREAS.length, 1)[0]);
    const area = choice("area", both("areaQ"), areas, t.areaHelp);
    area.id = "area";
    area.append(button(t.change, () => {
      collapsed = false;
      update();
      area.querySelector("input:checked").focus();
    }, { className: "change" }));
    return el("div", { id: "class" }, area, ...AREAS.map((a) => {
      const set = choice(`product-${a.id}`, both("productQ"), [...a.products.map((p) => [p.id, p.name]), ["none", both("noProduct")], ["unsure", both("unsure")]], t.productHelp);
      set.id = `product-${a.id}`;
      return set;
    }));
  }

  function drawClass(a, s) {
    $("class").hidden = !(s.duties && STEP1.every((q) => a[q.id]));
    const closed = collapsed && Boolean(a.area);
    $("area").classList.toggle("picked", closed);
    $("area").querySelector(".change").hidden = !closed;
    for (const area of AREAS) $(`product-${area.id}`).hidden = a.area !== area.id;
  }

  /** Who may assess the product. Shown under the decision, with what it was based on. */
  function assessmentCard(a) {
    const t = T[lang];
    const r = assessment(a);
    const chosen = [r.area ? r.area.name[lang] : a.area === "none" ? t.noArea : a.area === "unsure" ? t.unsure : t.state.open,
      ...(r.area ? [r.product?.name[lang] ?? { none: t.noProduct, unsure: t.unsure }[a[`product-${r.area.id}`]] ?? t.state.open] : [])];
    return [el("div", { className: "assessment" }, el("span", { className: "question" }, t.assessTitle), el("h3", {}, r.title[lang]), el("p", {}, r.text[lang]),
      ...(r.notes || []).map((note) => el("p", { className: "note" }, note[lang])),
      el("p", { className: "refs" }, refLink(r.ref), ...(r.source ? [el("small", {}, " · ", link(r.source.url, r.source.name[lang]))] : []))),
    el("p", { className: "note chosen" }, `${t.chosen} ${chosen.join(" → ")} `, button(t.change, () => go(1), { className: "change" }))];
  }

  const panel = (number, ...children) => el("div", { id: `panel${number}`, className: "panel" }, ...children);
  const navRow = (...children) => el("div", { className: "actions nav-row" }, ...children);

  function drawForm() {
    const t = T[lang];
    const old = $("form").childElementCount ? answers() : null;
    const wasOpen = Boolean($("support")?.open);
    const riskWasOpen = Boolean($("risk")?.open);
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
    for (const id of ["title", "intro", "privacy", "footer"]) $(id).textContent = t[id];
    drawKeep();
    $("footer").append(" ", ...SOURCES.flatMap((s, i) => [i ? " · " : "", link(s.url, s.name[lang])]));
    const version = document.querySelector('meta[name="version"]').content;
    if (version) $("footer").append(` · ${t.version} ${version}`);
    for (const b of $("lang").children) b.setAttribute("aria-pressed", String(b.value === lang));
    $("steps").setAttribute("aria-label", t.stepsLabel);
    $("steps").replaceChildren(el("ol", {}, ...t.steps.map((name, i) =>
      el("li", {}, button("", () => go(i + 1), { className: "step", id: `step${i + 1}` })))));
    t.steps.forEach((name, i) => $("steps").querySelectorAll("button")[i].replaceChildren(
      el("span", { className: "label" }, name), ...(i === 3 ? [el("span", { className: "optional" }, t.optional)] : [])));
    $("form").replaceChildren(
      panel(1, heading(t.step1), ...STEP1.flatMap((q) => [choice(q.id, q.q, q.options), ...(q.id === "kind" ? [Object.assign(choice(STEWARD.id, STEWARD.q, STEWARD.options), { id: "stewardQ" })] : [])]),
        el("div", { id: "interim", ariaLive: "polite" }), classQuestion(), navRow(el("button", { type: "submit", id: "next" }))),
      panel(2, heading(t.step2), ...DUTIES.map((d) => choice(d.id, d.question, YNU)),
        el("p", { className: "hint", id: "unanswered" }),
        navRow(el("button", { type: "submit" }, t.show), button(t.back, () => go(1), { className: "plain" }))),
      panel(4, heading(t.step3), el("p", { className: "hint" }, t.step3hint),
        ...FIELDS.filter((f) => !f.days).map(field),
        el("div", { className: "days" }, ...FIELDS.filter((f) => f.days).map(field)),
        el("label", { className: "check" }, el("input", { type: "checkbox", name: "turkish" }),
          { en: "We can also read reports in Turkish", tr: "Türkçe bildirimleri de okuyabiliriz" }[lang]),
        navRow(el("button", { type: "submit" }, t.create), button(t.back, () => go(3), { className: "plain" })),
        el("details", { className: "more", id: "support", open: wasOpen }, el("summary", {}, t.support), el("p", {}, t.supportHint),
          field(SUPPORT[0]), el("p", { className: "hint" }, t.supportStart), el("div", { className: "days" }, ...SUPPORT.slice(1, 3).map(field)), ...SUPPORT.slice(3).map(field),
          el("p", { id: "supportEnd", ariaLive: "polite" }), el("div", { id: "supportOut" })),
        riskCard(riskWasOpen)));
    if (old) {
      for (const input of $("form").elements) {
        if (input.type === "radio") input.checked = old[input.name] === input.value;
        else if (input.type === "checkbox") input.checked = old[input.name];
        else if (input.name) input.value = old[input.name] ?? "";
      }
    }
  }

  /** What a file of saved answers may hold: the fields of the form, and for a choice its values. */
  function known() {
    const fields = {};
    for (const input of $("form").elements) {
      if (!input.name) continue;
      if (input.type === "radio") (fields[input.name] ??= []).push(input.value);
      else fields[input.name] = input.type === "checkbox" ? "flag" : "text";
    }
    return fields;
  }

  /** Puts the answers of a file into the form. A field that the file does not have gets what the page starts with. */
  function fill(saved) {
    for (const input of $("form").elements) {
      if (input.type === "radio") input.checked = saved[input.name] === input.value;
      else if (input.type === "checkbox") input.checked = saved[input.name] === true;
      else if (input.name) input.value = saved[input.name] ?? [...FIELDS, ...SUPPORT].find((f) => f.id === input.name)?.value ?? "";
    }
  }

  /** Reads a file of saved answers in the browser. A file that cannot be used changes nothing but the note. */
  function openFile(file) {
    const say = (text) => { $("keepNote").textContent = text(T[lang]); };
    if (file.size > 1_000_000) return say((t) => t.keepError.foreign);
    return file.text().then((text) => {
      const found = openAnswers(text, known());
      if (found.error) return say((t) => t.keepError[found.error]);
      fill(found.answers);
      touched.clear();
      collapsed = Boolean(found.answers.area);
      if (step === 2 && !scope(answers()).duties) step = 3;
      show();
      return say((t) => t.keepOpened(found.saved, found.ignored));
    }, () => say((t) => t.keepError.broken));
  }

  /** Saving and opening the answers, below the line about privacy. The file never leaves the device. */
  function drawKeep() {
    const t = T[lang];
    const pick = el("input", { type: "file", accept: ".json,application/json", hidden: true, id: "keepFile" });
    pick.addEventListener("change", () => {
      if (pick.files[0]) openFile(pick.files[0]);
      pick.value = "";
    });
    $("keep").replaceChildren(el("p", {}, t.keep),
      el("div", { className: "actions" }, button(t.keepSave, () => download("resilkit-answers.json", saveAnswers(answers(), Object.keys(known()), new Date())), { className: "plain" }),
        button(t.keepOpen, () => pick.click(), { className: "plain" }), pick),
      el("p", { id: "keepNote", role: "status" }));
  }

  /** The decision first. A clear "yes" keeps its reason closed; the other answers need theirs to be read. */
  function verdict(s, Title = "strong") {
    const t = T[lang];
    const reason = [el("p", {}, s.reason[lang], " ", refLink(s.ref))];
    return el("div", { className: "verdict" }, el("span", { className: "question" }, t.scopeTitle), el(Title, { tabIndex: -1 }, t[s.result]),
      ...(s.result === "in" ? [el("details", { className: "more" }, el("summary", {}, t.why), ...reason)] : reason));
  }

  /** The parts that follow every answer: the early verdict, the step buttons and the count of open questions. */
  function update() {
    const t = T[lang];
    const a = answers();
    const s = scope(a);
    const complete = STEP1.every((q) => a[q.id]);
    // drawn only when it changes, so a screen reader does not repeat it
    const early = complete || !s.duties ? s.reason[lang] : "";
    if ($("interim").dataset.reason !== early) {
      $("interim").dataset.reason = early;
      $("interim").replaceChildren(...(early ? [verdict(s)] : []));
    }
    drawClass(a, s);
    // hidden also when another answer decides first, such as "we resell it"
    $("stewardQ").hidden = !s.stewards;
    $("next").textContent = s.duties ? t.next : t.toResult;
    $("step2").disabled = !s.duties;
    const open = DUTIES.filter((d) => !a[d.id]).length;
    $("unanswered").textContent = open ? t.unanswered(open) : "";
    drawErrors(a);
    $("support").hidden = !s.duties;
    $("risk").hidden = !s.duties;
    if (step === 4) {
      drawSupport(a);
      drawRisk(a);
      drawFiles(a);
    }
  }

  /** The end of support and its texts, below their own questions: they need none of the other fields. */
  function drawSupport(a) {
    const t = T[lang];
    const period = support(a);
    const end = period ? t.supportEnd(period.until[lang]) : t.supportMissing;
    // changed only when it differs, so a screen reader does not repeat it
    if ($("supportEnd").textContent !== end) $("supportEnd").replaceChildren(period ? el("strong", {}, end) : end);
    const open = [...$("supportOut").querySelectorAll("details")].map((d) => d.open);
    $("supportOut").replaceChildren(...(period ? [el("p", { className: "note" }, t.supportRound),
      ...(period.old ? [el("p", {}, t.supportBefore)] : []),
      ...(period.years < 5 ? [el("p", {}, t.supportShort)] : period.years === 5 ? [el("p", {}, t.supportFive)] : []),
      ...supportTexts(a).map((x, i) => el("details", { className: "more", open: Boolean(open[i]) }, el("summary", {}, t.supportKind[x.kind][x.lang]), ...textBlock(x.name, x.text, x.lang))),
      el("div", { className: "actions" }, button(t.addDates, () => download("resilkit.ics", calendar(a, new Date(), lang)), { className: "plain" })),
      el("p", { className: "note" }, t.supportKeep, " ", link("https://eur-lex.europa.eu/eli/C/2026/6013/oj", t.guidance)), el("p", { className: "note" }, t.supportOld)] : []));
  }

  function drawErrors(a) {
    const t = T[lang];
    const wrong = problems(a);
    for (const f of FIELDS) {
      const bad = touched.has(f.id) && wrong.includes(f.id);
      const message = $(`${f.id}-error`);
      const kind = f.days ? "days" : !a[f.id].trim() ? "required" : f.type;
      message.textContent = bad ? t.errors[kind] : "";
      message.hidden = !bad;
      $(f.id).setAttribute("aria-invalid", String(bad));
      if (bad) $(f.id).setAttribute("aria-describedby", message.id);
      else $(f.id).removeAttribute("aria-describedby");
    }
  }

  // the risk assessment: only this card uses these
  const { riskAssessment, riskOpen, technicalFile, requirements, REQUIREMENTS, HANDLING } = globalThis.resilkit;

  /** A field for more than one line, with its hint tied to it for a screen reader. */
  function area(id, label, hint, rows = 2) {
    const box = el("textarea", { id, name: id, rows, autocomplete: "off" });
    if (hint) box.setAttribute("aria-describedby", `${id}-hint`);
    return el("div", { className: "field" }, el("label", { htmlFor: id }, label), ...(hint ? [el("p", { className: "hint", id: `${id}-hint` }, hint)] : []), box);
  }

  /** The questions of the risk assessment (Art. 13(2)-(4)), closed until someone wants them: they are many. */
  function riskCard(open) {
    const t = T[lang];
    const text = (id, rows) => area(id, ...t.riskText[id], rows);
    const short = (id, more) => {
      const node = field({ id, label: both(id), ...more });
      node.append(el("p", { className: "hint", id: `${id}-hint` }, t.riskFromSupport));
      node.querySelector("input").setAttribute("aria-describedby", `${id}-hint`);
      return node;
    };
    return el("details", { className: "more", id: "risk", open }, el("summary", {}, t.risk), el("p", {}, t.riskHint),
      el("h3", {}, t.riskPart[0]), short("riskProduct"), text("riskPurpose"), text("riskUse"), text("riskWhere"), text("riskAssets"), short("riskYears", { days: true }),
      el("h3", {}, t.riskPart[1]), text("risks", 5),
      el("h3", {}, t.riskPart[2]), el("p", { className: "hint" }, t.riskReqHint),
      ...REQUIREMENTS.map((r) => {
        const set = choice(`req-${r.id}`, { [lang]: `(${r.id}) ${r.name[lang]}` }, [["yes", both("riskApplies")], ["no", both("riskNot")]], r.text[lang]);
        // two short answers fit on one line; there are 13 of these
        set.querySelector(".options").classList.remove("stacked");
        set.append(area(`req-${r.id}-note`, t.riskHow, r.ask[lang]));
        return set;
      }),
      el("h3", {}, t.riskPart[3]), text("riskOther", 3),
      el("h3", {}, t.riskPart[4]), el("p", { className: "hint" }, t.riskHandleHint),
      ...HANDLING.map((h) => area(`handle-${h.id}`, `${h.id}. ${h.text[lang]}`, t.riskKnown[h.id])),
      el("p", { id: "riskCount", role: "status" }), el("div", { id: "riskOut" }));
  }

  /** The follow-up of each requirement and the two drafts. A requirement asks "how" or "why" only once it is answered. */
  function drawRisk(a) {
    const t = T[lang];
    for (const r of requirements(a)) {
      const note = $(`req-${r.id}-note`).closest(".field");
      const no = r.status === "not" || r.status === "why";
      note.hidden = r.status === "open";
      note.querySelector("label").textContent = no ? t.riskWhy : t.riskHow;
      // the hint says what to write about meeting it, so it goes when the answer is no
      note.querySelector(".hint").hidden = no;
    }
    // changed only when it differs, so a screen reader does not repeat it
    const count = t.riskOpen(riskOpen(a));
    if ($("riskCount").textContent !== count) $("riskCount").textContent = count;
    const open = [...$("riskOut").querySelectorAll("details")].map((d) => d.open);
    $("riskOut").replaceChildren(...["en", "tr"].map((l, i) => el("details", { className: "more", open: Boolean(open[i]) }, el("summary", {}, t.userInfoLang[l]),
      ...textBlock(`risk-assessment-${l}.md`, riskAssessment(a, l), l))), el("p", { className: "note" }, t.riskKeep));
  }

  function download(name, text) {
    const type = name.endsWith(".ics") ? "text/calendar" : "text/plain";
    const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
    el("a", { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /** A text to copy or download. `textLang` names its language when that can differ from the page, so a screen reader changes its voice. */
  function textBlock(name, text, textLang) {
    const t = T[lang];
    // polite: "Copied" is read out without moving the focus
    const copy = el("button", { type: "button", className: "plain", ariaLive: "polite" }, t.copy);
    const pre = el("pre", { tabIndex: 0 }, text);
    if (textLang) pre.lang = textLang;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = t.copied;
      } catch {
        getSelection().selectAllChildren(pre); // no clipboard access: select it, so Ctrl+C works
      }
    });
    const save = button(t.download, () => download(name, text));
    return [el("div", { className: "actions" }, save, copy), pre];
  }
  // the two files are in English in both languages of the page
  const fileBlock = (name, title, hint, text) => [el("h3", {}, title), el("p", { className: "hint" }, hint), ...textBlock(name, text, "en")];

  // only the plan goes on paper, not the whole result
  function printPlan() {
    document.body.classList.add("only-plan");
    window.print();
  }

  function filesOffer() {
    const t = T[lang];
    return el("div", { className: "offer" }, el("span", { className: "question" }, t.optional), el("h3", {}, t.optionalTitle),
      el("p", {}, t.optionalText), button(t.toFiles, () => go(4)));
  }

  function drawResults() {
    const t = T[lang];
    const a = answers();
    const s = scope(a);
    const out = [verdict(s, "h2")];
    if (s.duties) {
      out.push(...assessmentCard(a));
      const list = checklist(a);
      const open = list.filter((d) => d.status !== "yes");
      const done = list.filter((d) => d.status === "yes");
      const rows = (items) => el("ul", { className: "duties" }, ...items.map((d) => el("li", { className: d.status },
        el("details", {},
          el("summary", {}, el("span", { className: "state" }, t.state[d.status]), el("span", { className: "name" }, d.title[lang])),
          el("p", {}, d.how[lang]),
          ...(d.links ? [el("p", {}, d.note[lang]), el("ul", {}, ...d.links.map((l) => el("li", {}, link(l.url, l.name), `: ${l.use[lang]}`)))] : []),
          refLink(d.ref)))));
      // one group for each date, in the order the duties apply
      out.push(el("h3", { className: "section" }, t.tasks), ...(open.length ? [] : [el("p", {}, t.allDone)]),
        ...["now", "2027", "good"].flatMap((when) => {
          const items = open.filter((d) => d.when === when);
          return items.length ? [el("h4", {}, t[when]), rows(items)] : [];
        }));
      if (done.length) out.push(el("details", { className: "more" }, el("summary", {}, t.done(done.length)), rows(done)));
      out.push(el("h3", { className: "section" }, t.later), ...LATER.map((d) => el("p", { className: "later" }, d.text[lang], " ", refLink(d.ref))));
      out.push(el("div", { className: "actions" }, button(t.addDates, () => download("resilkit.ics", calendar(a, new Date(), lang)), { className: "plain" })));
      out.push(filesOffer());
      const kinds = t.placed[a.kind] ? [a.kind] : ["software", "device"];
      out.push(el("details", { className: "more" }, el("summary", {}, t.placedTitle),
        ...kinds.flatMap((kind) => t.placed[kind]).map((text) => el("p", { className: "placed" }, text)),
        el("p", { className: "note" }, t.placedSource, " ", link("https://eur-lex.europa.eu/eli/C/2026/6013/oj", t.guidance))));
      out.push(el("details", { className: "more help" }, el("summary", {}, t.help), el("p", {}, t.helpIntro),
        el("ul", {}, ...HELP.map((h) => el("li", {}, link(h.url, h.name), `: ${t.helpUse[h.id]}`)))));
      out.push(el("h3", { className: "section" }, t.card), el("p", {}, t.cardIntro), el("p", {}, t.aware),
        el("ol", { className: "timeline" }, ...DEADLINES.map((d) => el("li", {},
          el("strong", {}, d.mark[lang]), el("div", {}, el("span", { className: "time" }, d.time[lang]), el("p", {}, d.what[lang]), refLink(d.ref))))),
        el("p", {}, link("https://www.enisa.europa.eu/topics/product-security/single-reporting-platform-srp", t.srp), " · ", link(LAW, t.law)),
        el("p", {}, t.where),
        el("details", { className: "more" }, el("summary", {}, t.noReportTitle), el("p", {}, t.noReport, " ", link(FAQ, t.voluntaryLink)), el("p", {}, t.stillFix)),
        el("p", { className: "note" }, t.awareSource, " ", link("https://eur-lex.europa.eu/eli/C/2026/6013/oj", t.awareLink)),
        el("p", { className: "note" }, t.small),
        el("h3", { className: "section" }, t.plan), el("p", {}, t.planHint),
        el("div", { className: "actions" }, button(t.planPrint, printPlan)),
        el("details", { className: "more plan" }, el("summary", {}, t.planOpen), ...textBlock(`incident-plan-${lang}.txt`, plan(a, lang))),
        el("h3", { className: "section" }, t.drafts), el("p", {}, t.draftsHint),
        ...reports(a).map((r) => el("details", { className: "more draft" }, el("summary", {}, `${t.draftKind[r.kind]}: ${t.draftStage[r.stage]}`), ...textBlock(r.name, r.text, "en"))),
        el("p", { className: "note" }, t.draftsSource, " ", link(GLOSSARY, t.draftsLink)),
        el("details", { className: "more platform" }, el("summary", {}, t.platformTitle), el("p", {}, t.overdue), el("p", {}, t.unavailable),
          el("p", { className: "note" }, link(FAQ, t.platformLink))),
        el("h3", { className: "section" }, t.notices), el("p", {}, t.noticesHint),
        ...userNotices(a).map((n) => el("details", { className: "more notice" }, el("summary", {}, t.noticeLang[n.lang]), ...textBlock(n.name, n.text, n.lang))),
        el("p", { className: "note" }, t.noticesSource, " ", link("https://eur-lex.europa.eu/eli/C/2026/6013/oj", t.noticesLink)),
        el("h3", { className: "section" }, t.advisories), el("p", {}, t.advisoriesHint),
        ...advisories(a).map((n) => el("details", { className: "more advisory" }, el("summary", {}, t.advisoryLang[n.lang]), ...textBlock(n.name, n.text, n.lang))),
        el("p", { className: "note" }, t.advisoriesWait, " ", link("https://github.com/secvisogram/secvisogram", "Secvisogram")));
    }
    // an organisation behind an open source project: its own short list, never the list of the manufacturer
    if (s.stewards?.length) {
      out.push(el("h3", { className: "section" }, t.stewards), el("p", { className: "note" }, t.stewardsWhen, " ", link(REPORTING, t.stewardsSource)),
        el("ul", { className: "stewards" }, ...s.stewards.map((item) => el("li", {}, item.text[lang], " ", refLink(item.ref)))),
        el("p", { className: "note" }, t.stewardsNote));
    }
    if (!s.duties) out.push(filesOffer());
    out.push(navRow(...(s.duties || s.stewards?.length ? [button(t.print, () => window.print(), { className: "plain" })] : []),
      button(t.back, () => go(s.duties ? 2 : 1), { className: "plain" })));
    $("results").replaceChildren(...out);
  }

  // drawn again on every change, so the files never differ from the answers
  function drawFiles(a) {
    const t = T[lang];
    if (problems(a).length) return $("files").replaceChildren();
    const now = new Date();
    $("files").replaceChildren(heading(t.files),
      ...fileBlock("disclosure-policy.md", t.policy, t.policyHint, policy(a, now)), ...fileBlock("security.txt", "security.txt", t.txtHint, securityTxt(a, now)),
      el("h3", {}, t.calendar), el("p", { className: "hint" }, t.calendarHint),
      el("div", { className: "actions" }, button(t.download, () => download("resilkit.ics", calendar(a, now, lang)))),
      // only the manufacturer draws it up
      ...(scope(a).duties ? [el("h3", { className: "section" }, t.declarations), el("p", {}, t.declarationsHint),
        ...declarations(a).map((d) => el("details", { className: "more draft" }, el("summary", {}, t.declarationKind[d.kind]), ...textBlock(d.name, d.text, "en"))),
        el("p", { className: "note" }, t.declarationsKeep),
        // the place that fits the answer comes first; a device often comes with software
        el("h3", { className: "section" }, t.ce), el("p", {}, t.ceWhen),
        ...(a.kind === "device" ? ["device", "software"] : ["software", "device"]).map((kind) => el("p", { className: "ce" }, t.cePlace[kind])),
        el("p", { className: "note" }, t.ceBody, " ", link("https://single-market-economy.ec.europa.eu/single-market/goods/ce-marking_en", t.ceLink)),
        el("h3", { className: "section" }, t.userInfo), el("p", {}, t.userInfoHint),
        ...["en", "tr"].map((l) => el("details", { className: "more userinfo" }, el("summary", {}, t.userInfoLang[l]), ...textBlock(`user-information-${l}.md`, userInformation(a, l), l))),
        el("p", { className: "note" }, t.userInfoKeep),
        // the largest job comes last: it collects the drafts above
        el("h3", { className: "section" }, t.techFile), el("p", {}, t.techFileHint),
        ...["en", "tr"].map((l) => el("details", { className: "more outline" }, el("summary", {}, t.techFileLang[l]), ...textBlock(`technical-file-${l}.md`, technicalFile(a, l), l))),
        el("p", { className: "note" }, t.techFileKeep)] : []));
  }

  function show() {
    const t = T[lang];
    for (const n of [1, 2, 4]) $(`panel${n}`).hidden = n !== step;
    $("results").hidden = step !== 3;
    $("files").hidden = step !== 4;
    $("progress").textContent = t.progress(step, t.steps.length, t.steps[step - 1]);
    t.steps.forEach((_, i) => {
      if (i + 1 === step) $(`step${i + 1}`).setAttribute("aria-current", "step");
      else $(`step${i + 1}`).removeAttribute("aria-current");
    });
    if (step === 3) drawResults();
    update();
  }

  function setLang(chosen) {
    lang = chosen;
    inAddress = true;
    drawForm();
    show();
  }

  /** Opens a step. The browser's Back button returns to the one before, with the answers kept. */
  function go(next, remember = true) {
    const target = next === 2 && !scope(answers()).duties ? 3 : next;
    if (remember && target !== step) history.pushState({ step: target }, "");
    step = target;
    show();
    scrollTo(0, 0);
    (step === 3 ? $("results") : $(`panel${step}`)).querySelector("h2").focus({ preventScroll: true });
  }

  $("form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (step === 1) return go(2);
    if (step === 2) return go(3);
    for (const f of FIELDS) touched.add(f.id);
    update();
    const invalid = $("form").querySelector('[aria-invalid="true"]');
    if (invalid) return invalid.focus();
    $("files").querySelector("h2").focus();
  });
  $("form").addEventListener("input", update);
  // Enter in a question about the support period must not check the fields of the two files
  $("form").addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.matches(":is(#support, #risk) input")) event.preventDefault();
  });
  // detail is 0 for the keyboard: arrow keys choose while they move, so the list must stay open then
  $("form").addEventListener("click", (event) => {
    const label = event.target.closest("#area label");
    if (!label || !event.detail) return;
    collapsed = true;
    update();
    // after the radio is checked and the list is closed
    requestAnimationFrame(() => $("area").scrollIntoView({ block: "nearest" }));
  });
  $("form").addEventListener("change", (event) => {
    const { id, value } = event.target;
    if (FIELDS.some((f) => f.id === id) && value.trim()) {
      touched.add(id);
      drawErrors(answers());
    }
  });
  addEventListener("popstate", (event) => {
    if (!event.state) {
      // not the Back button: the end of the address was edited, so the step stays
      history.replaceState({ step }, "");
      if (linked()) setLang(linked());
      return;
    }
    // the entry can be older than the last change of language
    if (inAddress) history.replaceState(event.state, "", `#${lang}`);
    go(event.state.step, false);
  });
  // closed rows would be missing on paper
  let closed = [];
  addEventListener("beforeprint", () => {
    closed = [...document.querySelectorAll("details:not([open])")];
    for (const d of closed) d.open = true;
  });
  addEventListener("afterprint", () => {
    for (const d of closed) d.open = false;
    document.body.classList.remove("only-plan");
  });

  // <details> cannot animate its height in every browser, so the click is taken over here
  const moving = new Map();
  document.addEventListener("click", (event) => {
    const summary = event.target.closest("summary");
    if (!summary || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    const d = summary.parentElement;
    const from = d.offsetHeight;
    const running = moving.get(d);
    const opening = running ? !running.opening : !d.open;
    running?.animation.cancel();
    d.open = true;
    const style = getComputedStyle(d);
    const closedHeight = summary.getBoundingClientRect().bottom - d.getBoundingClientRect().top + parseFloat(style.paddingBottom) + parseFloat(style.borderBottomWidth);
    const to = opening ? d.offsetHeight : closedHeight;
    d.classList.toggle("closing", !opening);
    const animation = d.animate({ height: [`${from}px`, `${to}px`], overflow: ["hidden", "hidden"] }, { duration: 150, easing: "ease-out" });
    moving.set(d, { animation, opening });
    animation.onfinish = () => {
      d.open = opening;
      d.classList.remove("closing");
      moving.delete(d);
    };
  });

  $("lang").addEventListener("click", (event) => {
    const chosen = event.target.closest("button")?.value;
    if (!chosen || chosen === lang) return;
    history.replaceState(history.state, "", `#${chosen}`);
    setLang(chosen);
  });
  history.replaceState({ step }, "");
  drawForm();
  show();
})();
