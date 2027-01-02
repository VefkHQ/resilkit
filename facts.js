// The short answers under the first step. build.mjs also writes them into the page itself, so that they can be read
// without JavaScript: by a search engine, by a tool that only fetches the page, and by a reader who has scripts off.
// Every answer names its article. Check a changed sentence against the law text in both languages.
(() => {
  const L = (en, tr) => ({ en, tr });

  globalThis.resilkitFacts = {
    // What build.mjs writes into the page: the first lines, and the head of the Turkish page, which has an address of its own (/tr/).
    // app.js has the same title and intro; a page test fails when they differ.
    page: {
      en: {
        title: "Is your company ready for the EU Cyber Resilience Act?",
        intro: "Answer a few questions. You get a to-do list, a draft disclosure policy and a security.txt file.",
      },
      tr: {
        pageTitle: "AB Siber Dayanıklılık Yasası kontrolü | resilkit",
        description: "AB Siber Dayanıklılık Yasası (Cyber Resilience Act) ürününüzü kapsıyor mu, neyi ne zamana kadar yapmanız gerekiyor? Küçük şirketler için ücretsiz kontrol, Türkçe ve İngilizce. Cevaplarınız tarayıcınızda kalır.",
        shareTitle: "AB Siber Dayanıklılık Yasası kontrolü",
        shareText: "Ürününüzü kapsıyor mu, neyi ne zamana kadar yapmanız gerekiyor? Ücretsiz, Türkçe ve İngilizce.",
        title: "Şirketiniz AB Siber Dayanıklılık Yasası'na hazır mı?",
        intro: "Birkaç soruyu cevaplayın. Yapılacaklar listesi, bildirim politikası taslağı ve security.txt dosyası alın.",
      },
    },
    heading: L("The law in short", "Kısaca yasa"),
    law: L("Law text", "Yasa metni"),
    items: [
      { q: L("What is the Cyber Resilience Act?", "Siber Dayanıklılık Yasası nedir?"),
        a: L("An EU law, Regulation (EU) 2024/2847, with security rules for products with digital elements: software, and devices with software in them, that are offered on the EU market and whose intended or foreseeable use includes a data connection to a device or a network. (Art. 2(1), 3(1))",
          "AB'nin 2024/2847 sayılı Tüzüğü (Cyber Resilience Act, CRA). Dijital unsur içeren ürünlere güvenlik kuralları getirir: AB pazarında sunulan ve amaçlanan ya da öngörülebilir kullanımı bir cihaza ya da ağa veri bağlantısı içeren yazılımlar ve içinde yazılım olan cihazlar. (Madde 2(1), 3(1))") },
      { q: L("From when does it apply?", "Ne zaman başlıyor?"),
        a: L("The duty to report actively exploited vulnerabilities and severe incidents applies from 11 September 2026. The other duties of manufacturers, importers and distributors apply from 11 December 2027. A product placed on the market before that day has only the reporting duty, unless it is substantially modified from then on. (Art. 69(2)-(3), 71(2))",
          "Aktif olarak kötüye kullanılan açıkları ve ciddi olayları bildirme yükümlülüğü 11 Eylül 2026'da başlar. Üreticilerin, ithalatçıların ve dağıtıcıların diğer yükümlülükleri 11 Aralık 2027'de başlar. O günden önce piyasaya arz edilen bir üründe, o günden itibaren önemli ölçüde değiştirilmedikçe yalnızca bildirme yükümlülüğü vardır. (Madde 69(2)-(3), 71(2))") },
      { q: L("Does it apply to a company outside the EU, for example in Türkiye?", "AB dışındaki, örneğin Türkiye'deki bir şirketi kapsar mı?"),
        a: L("Yes. The law looks at where the product is offered, not at where the company is: it covers products that are made available on the EU market in the course of a commercial activity, for payment or free of charge. (Art. 2(1), 3(22))",
          "Evet. Yasa şirketin nerede olduğuna değil, ürünün nerede sunulduğuna bakar: ticari bir faaliyet kapsamında, ücretli ya da ücretsiz olarak AB pazarında sunulan ürünleri kapsar. (Madde 2(1), 3(22))") },
      { q: L("Who has to do it?", "Kim sorumlu?"),
        a: L("Most duties fall on the manufacturer: whoever develops a product, or has it developed, and markets it under its own name or trademark. Importers and distributors have shorter duties of their own. (Art. 3(13), 13, 19, 20)",
          "Yükümlülüklerin çoğu üreticinindir: ürünü geliştiren ya da geliştirten ve kendi adı ya da markasıyla piyasaya sunan kişi ya da şirket. İthalatçıların ve dağıtıcıların daha kısa, ayrı yükümlülükleri vardır. (Madde 3(13), 13, 19, 20)") },
      { q: L("What is not covered?", "Neler kapsam dışında?"),
        a: L("Usually not covered: a service that is used only in the browser, unless you developed it or had it developed, and an app or device you offer needs it for one of its functions; free and open source software that is not part of a commercial activity; medical devices, vehicles, certified aviation products and marine equipment, which have EU rules of their own; and products made only for national security or defence. (Art. 2(2)-(4), 2(7), 3(2), 3(22))",
          "Genelde kapsam dışında olanlar: yalnızca tarayıcıdan kullanılan hizmetler (hizmeti siz geliştirdiyseniz ya da geliştirttiyseniz ve sunduğunuz bir uygulama ya da cihazın bir işlevi ona bağlıysa kapsama girer); ticari faaliyetin parçası olmayan özgür ve açık kaynak yazılım; kendi AB kuralları olan tıbbi cihazlar, araçlar, sertifikalı havacılık ürünleri ve gemi donanımı; yalnızca ulusal güvenlik ya da savunma için üretilen ürünler. (Madde 2(2)-(4), 2(7), 3(2), 3(22))") },
      { q: L("What does a manufacturer have to do?", "Üretici ne yapmak zorunda?"),
        a: L("In short: assess the cybersecurity risks and build the product to the security requirements of Annex I; handle vulnerabilities and give security updates during the support period, which is at least five years, or as long as the product is expected to be in use if that is shorter; write the technical file, draw up the EU declaration of conformity and put the CE mark on the product or, for software, on the declaration or the product's website; and report actively exploited vulnerabilities and severe incidents. (Art. 13, 14, 28, 30, 31, Annex I)",
          "Kısaca: siber güvenlik risklerini değerlendirmek ve ürünü Annex I'deki güvenlik gereklerine göre geliştirmek; destek süresi boyunca açıkları ele almak ve güvenlik güncellemesi vermek (süre en az beş yıldır; ürünün daha kısa kullanılması bekleniyorsa o kadardır); teknik dosyayı yazmak, AB uygunluk beyanını düzenlemek ve CE işaretini ürüne, yazılımda ise beyana ya da ürünün web sitesine koymak; aktif olarak kötüye kullanılan açıkları ve ciddi olayları bildirmek. (Madde 13, 14, 28, 30, 31, Annex I)") },
      { q: L("What has to be reported, and how fast?", "Ne bildirilir, ne kadar sürede?"),
        a: L("An actively exploited vulnerability in the product, and a severe incident that affects its security. An early warning within 24 hours after you become aware of it, a fuller notification within 72 hours, and a final report: for a vulnerability no later than 14 days after a fix or another measure is available, for an incident within one month after the 72-hour notification. The reports go through the single reporting platform of ENISA. (Art. 14(1)-(4), 14(7), 16)",
          "Üründeki aktif olarak kötüye kullanılan bir açık ve ürünün güvenliğini etkileyen ciddi bir olay. Öğrendikten sonra 24 saat içinde ilk uyarı, 72 saat içinde daha ayrıntılı bildirim, ardından son rapor: açık için düzeltme ya da başka bir önlem hazır olduktan sonra en geç 14 gün içinde, olay için 72 saatlik bildirimden sonra bir ay içinde. Bildirimler ENISA'nın tek bildirim platformu üzerinden yapılır. (Madde 14(1)-(4), 14(7), 16)") },
      { q: L("How high are the fines?", "Cezalar ne kadar?"),
        a: L("For breaking the security requirements of Annex I or the duties of Articles 13 and 14: up to EUR 15 million or, for a company, up to 2.5% of its worldwide turnover of the year before, whichever is higher. Micro and small enterprises are not fined for missing the 24-hour deadline, but the duty to report stays. (Art. 64(2), 64(10))",
          "Annex I'deki güvenlik gereklerine ya da Madde 13 ve 14'teki yükümlülüklere uymamanın cezası: 15 milyon avroya kadar ya da, şirketler için, bir önceki yılın dünya çapındaki cirosunun %2,5'ine kadar; hangisi yüksekse. Mikro ve küçük işletmelere 24 saatlik süreyi kaçırdıkları için ceza kesilmez, ama bildirme yükümlülüğü sürer. (Madde 64(2), 64(10))") },
      { q: L("What does this page do?", "Bu sayfa ne yapar?"),
        a: L("It asks a few questions. Then it shows whether the law probably applies to your product, a to-do list with the dates, and drafts that you can change: a disclosure policy, a security.txt file, a plan for incidents and the reports. Everything you type stays in your browser. It is a guide, not legal advice.",
          "Birkaç soru sorar. Sonra yasanın ürününüzü büyük olasılıkla kapsayıp kapsamadığını, tarihleriyle bir yapılacaklar listesini ve değiştirebileceğiniz taslakları gösterir: bildirim politikası, security.txt dosyası, olay planı ve bildirimler. Yazdığınız her şey tarayıcınızda kalır. Bu bir rehberdir, hukuki danışmanlık değildir.") },
    ],
  };
})();
