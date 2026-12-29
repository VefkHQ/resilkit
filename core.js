// Pure logic: answers in, results out. No DOM, no network, no storage.
// A classic script, so index.html also works when it is opened from disk.
(() => {
  "use strict";

  const L = (en, tr) => ({ en, tr });
  const LAW = "https://eur-lex.europa.eu/eli/reg/2024/2847/oj";
  /** The official texts behind the page. The correction matters: it extends the exception of Art. 64(10) to late reports. */
  const SOURCES = [
    { name: L("Law text", "Yasa metni"), url: LAW },
    { name: L("Correction of 2 July 2025 (Art. 64(10))", "2 Temmuz 2025 düzeltmesi (Madde 64(10))"), url: "https://eur-lex.europa.eu/eli/reg/2024/2847/corrigendum/2025-07-02/oj" },
    { name: L("Commission guidance", "Komisyon rehberi"), url: "https://eur-lex.europa.eu/eli/C/2026/6013/oj" },
  ];

  /**
   * The duties of an open-source software steward, in plain words and in the order of Art. 24. They apply from 11 December 2027, the reports too:
   * the Commission and ENISA say so, with Art. 71(2). Art. 24(3) makes each report a duty only to a certain extent, so each line starts with that limit.
   */
  const STEWARD = [
    { ref: "Art. 24(1)", text: L("Put a cybersecurity policy in place and document it so that it can be checked. It helps the developers to build a secure product and to handle vulnerabilities effectively. It takes into account what kind of organisation you are.",
      "Bir siber güvenlik politikası oluşturun ve doğrulanabilecek şekilde belgeleyin. Politika, geliştiricilerin güvenli bir ürün geliştirmesine ve açıkları etkili biçimde ele almasına yardımcı olur. Kuruluşunuzun yapısını ve özelliklerini dikkate alır.") },
    { ref: "Art. 24(1)", text: L("Cover in that policy how vulnerabilities are documented, addressed and fixed. Promote sharing what is known about them within the open source community, and encourage the developers to report vulnerabilities voluntarily (Art. 15).",
      "Bu politikada açıkların nasıl belgeleneceğini, ele alınacağını ve giderileceğini yazın. Bulunan açıklarla ilgili bilgilerin açık kaynak topluluğunda paylaşılmasını ve geliştiricilerin açıkları gönüllü olarak bildirmesini (Madde 15) teşvik edin.") },
    { ref: "Art. 24(2)", text: L("Work with the market surveillance authorities when they ask, to reduce the risks of the software. When one asks with reasons, give it the documented policy in a language it easily understands, on paper or electronically.",
      "Piyasa gözetimi makamları istediğinde, yazılımın risklerini azaltmak için onlarla iş birliği yapın. Bir makam gerekçeli olarak istediğinde belgelenmiş politikayı onun kolayca anlayacağı bir dilde, kâğıt üzerinde ya da elektronik olarak verin.") },
    { ref: "Art. 24(3), 14(1)", text: L("As far as you are involved in the development: report an actively exploited vulnerability that you learn of on the EU's single reporting platform, to the CSIRT and ENISA.",
      "Geliştirmede yer aldığınız ölçüde: öğrendiğiniz, aktif olarak kötüye kullanılan bir açığı AB'nin tek bildirim platformu üzerinden CSIRT'e ve ENISA'ya bildirin.") },
    { ref: "Art. 24(3), 14(3)", text: L("As far as a severe incident with an impact on the security of the software affects systems that you provide for its development, such as code hosting or build servers: report it in the same way.",
      "Yazılımın güvenliğini etkileyen ciddi bir olay, geliştirme için sağladığınız sistemleri (örneğin kod barındırma ya da derleme sunucuları) etkilediği ölçüde: olayı aynı yoldan bildirin.") },
    { ref: "Art. 24(3), 14(8)", text: L("In the case of such an incident, also tell the affected users, and all users where appropriate, and say what they can do where necessary. The Commission guidance (point 82, not binding) expects this for an actively exploited vulnerability too, when you give engineering resources: tell all users where appropriate, and the affected users directly as far as you have a direct relationship with them.",
      "Böyle bir olayda etkilenen kullanıcılara, uygun olduğunda bütün kullanıcılara da haber verin ve gerekiyorsa ne yapabileceklerini yazın. Komisyon rehberi (82. nokta, bağlayıcı değil), projeye mühendislik desteği veriyorsanız bunu aktif olarak kötüye kullanılan açıklar için de bekler: uygun olduğunda bütün kullanıcılara, doğrudan ilişkiniz olduğu ölçüde etkilenen kullanıcılara da doğrudan haber verin.") },
    { ref: "Art. 52(3)", text: L("When a market surveillance authority finds that you do not meet these duties, correct it.",
      "Bir piyasa gözetimi makamı bu yükümlülükleri yerine getirmediğinizi tespit ederse eksikleri giderin.") },
  ];

  /**
   * Whether the Cyber Resilience Act (CRA) seems to apply, and why. A hint, not legal advice.
   * `duties` is false when the list of manufacturer duties would mislead.
   */
  function scope(a) {
    if (a.eu === "no") {
      return { result: "out", duties: false, reason: L(
        "The CRA covers products made available on the EU market. You said yours is not. This changes when you start offering it there, even free of charge.",
        "Yasa, AB pazarına sunulan ürünleri kapsar. Ürününüzü AB'de sunmadığınızı söylediniz. Ücretsiz bile olsa AB'de sunmaya başlarsanız durum değişir."), ref: "Art. 2(1)" };
    }
    if (a.kind === "saas") {
      return { result: "unclear", duties: false, reason: L(
        "A service used only in the browser is usually not a \"product\" here, so the to-do list is not shown. It is covered when an app or device you offer needs it for even one of its functions, and you developed it or had it developed. In that case, answer again for the app or device. Other rules, such as NIS2, may apply.",
        "Yalnızca tarayıcıdan kullanılan bir hizmet genelde bu yasadaki \"ürün\" sayılmaz; bu yüzden liste gösterilmiyor. Sunduğunuz bir uygulama ya da cihazın tek bir işlevi bile bu hizmete bağlıysa ve hizmeti siz geliştirdiyseniz ya da geliştirttiyseniz kapsama girer. Bu durumda soruları o uygulama ya da cihaz için yeniden cevaplayın. NIS2 gibi başka kurallar geçerli olabilir."), ref: "Art. 3(1)-(2)" };
    }
    if (a.role === "reseller") {
      return { result: "unclear", duties: false, reason: L(
        "You sell a product under someone else's brand. The to-do list of this page is for manufacturers, so it is not shown. Importers and distributors have their own duties from 11 December 2027, for example to check the CE mark and to tell the manufacturer about a vulnerability they learn of. If you put your own name on the product or change it substantially, you count as the manufacturer.",
        "Başkasının markasını taşıyan bir ürünü satıyorsunuz. Bu sayfadaki liste üreticiler için olduğundan gösterilmiyor. İthalatçı ve dağıtıcıların 11 Aralık 2027'den itibaren ayrı yükümlülükleri var; örneğin CE işaretini kontrol etmek ve öğrendikleri bir açığı üreticiye bildirmek. Ürüne kendi adınızı koyar ya da onu önemli ölçüde değiştirirseniz üretici sayılırsınız."), ref: "Art. 19-21, 71(2)" };
    }
    if (a.role === "customer") {
      return { result: "unclear", duties: false, reason: L(
        "The manufacturer is whoever markets a product under their own name, also when someone else developed it. Here that is usually your customer, so the to-do list is not shown. You are covered too when you offer the product yourself, or license your own code to the customer (Commission guidance, example 7, not binding): then answer again with \"Ours\". Your customer will probably ask you for a component list, a way to report flaws to you and fixes during the support period. Settle this in your contract.",
        "Başkası geliştirmiş olsa bile, bir ürünü kendi adıyla piyasaya sunan üreticidir. Burada bu genelde müşterinizdir; bu yüzden liste gösterilmiyor. Ürünü kendiniz de sunuyorsanız ya da kendi kodunuzu müşteriye lisanslıyorsanız siz de kapsamdasınız (Komisyon rehberi, 7. örnek, bağlayıcı değil): bu durumda soruyu \"Bizim\" diye cevaplayın. Müşteriniz büyük olasılıkla sizden bileşen listesi, açıkları size bildirebileceği bir yol ve destek süresi boyunca düzeltme isteyecektir. Bunları sözleşmede netleştirin."), ref: "Art. 3(13), 13(5)" };
    }
    if (a.kind === "oss") {
      const free = L(
        "Free and open source software that is not part of a commercial activity is generally not covered, so the to-do list is not shown. If you charge for it, sell a paid edition or make money through it, answer again as software, unless you are a not-for-profit organisation that uses all earnings after costs for its not-for-profit goals. Donations or optional paid support alone usually do not count.",
        "Ticari faaliyetin parçası olmayan özgür ve açık kaynak yazılım genelde kapsam dışıdır; bu yüzden liste gösterilmiyor. Yazılımı ücretli veriyor, ücretli sürüm satıyor ya da onun üzerinden para kazanıyorsanız soruyu yazılım olarak yeniden cevaplayın; masraflardan sonra kalan bütün gelirini kâr amacı gütmeyen hedefleri için kullanan bir kuruluşsanız buna gerek yoktur. Yalnızca bağış ya da isteğe bağlı ücretli destek genelde sayılmaz.");
      const who = L("A steward is an organisation, not a private person, that systematically supports the development of open source software meant for commercial use over the long term and keeps it viable, without being its manufacturer (Art. 3(14)).",
        "Açık kaynak yazılım sorumlusu (steward), ticari kullanıma yönelik açık kaynak yazılımın geliştirilmesini uzun süreli ve düzenli olarak destekleyen, yazılımın yaşamasını sağlayan ve onun üreticisi olmayan bir kuruluştur; gerçek kişi olamaz (Madde 3(14)).");
      const lighter = L("It has a few lighter duties from 11 December 2027 and is not fined (Art. 64(10)).",
        "11 Aralık 2027'den itibaren birkaç hafif yükümlülüğü vardır ve ona para cezası kesilmez (Madde 64(10)).");
      const more = {
        yes: L(`You may be a steward. ${who.en} ${lighter.en}`, `Açık kaynak yazılım sorumlusu olabilirsiniz. ${who.tr} ${lighter.tr}`),
        no: L("A private person, or someone who only contributes code to a project of others, is not a steward.", "Gerçek kişiler ve başkalarının projesine yalnızca kod katkısı yapanlar açık kaynak yazılım sorumlusu sayılmaz."),
        unsure: L(`${who.en} ${lighter.en}`, `${who.tr} ${lighter.tr}`),
      }[a.steward] ?? L("An organisation that keeps up such a project for commercial use can have a few lighter duties. To see them, answer the question about long-term support in the first step.",
        "Böyle bir projeyi ticari kullanım için sürekli destekleyen bir kuruluşun birkaç hafif yükümlülüğü olabilir. Bunları görmek için ilk adımdaki uzun süreli destek sorusunu cevaplayın.");
      return { result: "unclear", duties: false, stewards: a.steward === "yes" || a.steward === "unsure" ? STEWARD : [],
        reason: L(`${free.en} ${more.en}`, `${free.tr} ${more.tr}`), ref: "Art. 3(14), 3(22), 3(48), 24, 64(10)" };
    }
    if (a.sector === "yes") {
      return { result: "unclear", duties: true, reason: L(
        "Many medical devices, vehicles, certified aviation products, marine equipment and products made only for defence are excluded. General-purpose products or parts that are also sold to these sectors are usually still covered. Check which rule covers yours. The list below applies only if the CRA does.",
        "Birçok tıbbi cihaz, araç, sertifikalı havacılık ürünü, gemi donanımı ve yalnızca savunma için üretilen ürün kapsam dışıdır. Bu sektörlere de satılan genel amaçlı ürün ve parçalar ise genelde kapsamdadır. Sizinkini hangi kuralın kapsadığını kontrol edin. Aşağıdaki liste yalnızca bu yasa sizi kapsıyorsa geçerlidir."), ref: "Art. 2(2)-(7)" };
    }
    if (!a.eu || !a.kind || !a.role || !a.sector) {
      return { result: "unclear", duties: true, reason: L("Answer all questions of step 1 to see this.", "Bunu görmek için 1. adımdaki bütün soruları cevaplayın."), ref: "" };
    }
    if (a.eu !== "yes") {
      return { result: "unclear", duties: true, reason: L(
        "First find out whether your product is offered in the EU, also through a reseller, an app store or free of charge. If it is, the CRA probably applies, and so does the list below.",
        "Önce ürününüzün AB'de sunulup sunulmadığını öğrenin; bayi, uygulama mağazası ya da ücretsiz dağıtım da sayılır. Sunuluyorsa yasa ve aşağıdaki liste büyük olasılıkla sizin için geçerlidir."), ref: "Art. 2(1), 3(22)" };
    }
    return { result: "in", duties: true, reason: L(
      "You make software or a device under your own name and offer it in the EU. That usually makes you a manufacturer under the CRA, also when your company is outside the EU. A product that never connects to a device or network, not even indirectly, is not covered. An authorised representative in the EU is optional. An EU importer must check your documents and CE mark from 11 December 2027.",
      "Kendi adınızla yazılım ya da cihaz üretip AB'de sunuyorsunuz. Şirketiniz AB dışında olsa bile bu genelde sizi yasadaki \"üretici\" yapar. Hiçbir cihaza ya da ağa dolaylı olarak bile bağlanmayan ürün kapsam dışıdır. AB'de yetkili temsilci atamak isteğe bağlıdır. AB'deki ithalatçı 11 Aralık 2027'den itibaren belgelerinizi ve CE işaretinizi kontrol etmek zorundadır."), ref: "Art. 2(1), 3(13), 18(1), 19(2)" };
  }

  const ACT = "https://eur-lex.europa.eu/eli/reg_impl/2025/2392/oj";
  const STANDARDS = "https://digital-strategy.ec.europa.eu/en/policies/cra-standardisation";

  // one row for each entry of Annex III (classes "I" and "II") and Annex IV ("critical")
  const P = (id, cls, en, tr) => ({ id, cls, name: L(en, tr) });
  /** The product types, grouped by area so that the question stays short. The grouping is ours, not the law's. */
  const AREAS = [
    { id: "identity", name: L("Identity and access", "Kimlik ve erişim"), hint: L("Password manager, single sign-on, certificate management", "Parola yöneticisi, tek oturum açma, sertifika yönetimi"), products: [
      P("iam", "I", "Identity or privileged access management, including authentication and access control readers, biometric ones too", "Kimlik ya da ayrıcalıklı erişim yönetimi, kimlik doğrulama ve geçiş kontrol okuyucuları (biyometrik olanlar dahil)"),
      P("passwords", "I", "Password manager", "Parola yöneticisi"),
      P("pki", "I", "Public key infrastructure or digital certificate issuance", "Açık anahtar altyapısı (PKI) ya da dijital sertifika üretimi"),
    ] },
    { id: "network", name: L("Network and protection", "Ağ ve koruma"), hint: L("VPN, firewall, antivirus, router", "VPN, güvenlik duvarı, antivirüs, router"), products: [
      P("vpn", "I", "VPN", "VPN"),
      P("firewall", "II", "Firewall, intrusion detection or prevention system", "Güvenlik duvarı, saldırı tespit ya da önleme sistemi"),
      P("antivirus", "I", "Antivirus or malware removal", "Antivirüs, zararlı yazılım temizleme"),
      P("router", "I", "Router, modem for the internet, or switch", "Router, internet modemi, switch"),
      P("netmgmt", "I", "Network management system", "Ağ yönetim sistemi"),
      P("siem", "I", "Security information and event management (SIEM)", "Güvenlik olaylarını toplayıp analiz eden sistem (SIEM)"),
      P("netif", "I", "Physical or virtual network interface", "Fiziksel ya da sanal ağ arayüzü"),
    ] },
    { id: "system", name: L("Operating system, browser, virtualisation", "İşletim sistemi, tarayıcı, sanallaştırma"), hint: L("Boot manager, hypervisor, container runtime", "Boot yöneticisi, hipervizör, konteyner çalıştırıcı"), products: [
      P("os", "I", "Operating system", "İşletim sistemi"),
      P("browser", "I", "Browser, standalone or embedded", "Tarayıcı (tek başına ya da gömülü)"),
      P("boot", "I", "Boot manager", "Boot yöneticisi"),
      P("hypervisor", "II", "Hypervisor or container runtime", "Hipervizör ya da konteyner çalıştırıcı"),
    ] },
    { id: "chips", name: L("Chips, smart cards and meters", "Çip, akıllı kart ve sayaç"), hint: L("Processor with security functions, secure element, smart meter gateway", "Güvenlik işlevli işlemci, güvenli eleman, akıllı sayaç ağ geçidi"), products: [
      P("cpu", "I", "Microprocessor with security functions", "Güvenlik işlevli mikroişlemci"),
      P("mcu", "I", "Microcontroller with security functions", "Güvenlik işlevli mikrodenetleyici"),
      P("asic", "I", "ASIC or FPGA with security functions", "Güvenlik işlevli ASIC ya da FPGA"),
      P("tamper-cpu", "II", "Tamper-resistant microprocessor", "Kurcalamaya dayanıklı mikroişlemci"),
      P("tamper-mcu", "II", "Tamper-resistant microcontroller", "Kurcalamaya dayanıklı mikrodenetleyici"),
      P("securitybox", "critical", "Hardware device with a security box, for example a payment terminal", "Güvenlik kutulu donanım, örneğin ödeme terminali"),
      P("smartcard", "critical", "Smart card or secure element", "Akıllı kart ya da güvenli eleman"),
      P("meter", "critical", "Smart meter gateway or a device for secure cryptoprocessing", "Akıllı sayaç ağ geçidi ya da güvenli kripto işlemleri cihazı"),
    ] },
    { id: "home", name: L("Smart home and wearables", "Akıllı ev ve giyilebilir"), hint: L("Smart lock, camera, voice assistant, connected toy, smartwatch", "Akıllı kilit, kamera, sesli asistan, bağlantılı oyuncak, akıllı saat"), products: [
      P("assistant", "I", "Smart home virtual assistant", "Akıllı ev sesli asistanı"),
      P("homesecurity", "I", "Smart home security: door lock, camera, baby monitor, alarm", "Akıllı ev güvenliği: kapı kilidi, kamera, bebek monitörü, alarm"),
      P("toy", "I", "Connected toy that interacts or tracks location", "Etkileşen ya da konum izleyen bağlantılı oyuncak"),
      P("wearable", "I", "Wearable for health monitoring (not a medical device) or for children", "Sağlık izleyen (tıbbi cihaz olmayan) ya da çocuklara yönelik giyilebilir ürün"),
    ] },
  ];

  const OSS = L(
    "Free and open source software in this class can use any of the normal ways, including your own assessment, if its technical documentation is public when it is placed on the market (Art. 32(5)).",
    "Bu sınıftaki özgür ve açık kaynak yazılım, piyasaya arz edilirken teknik belgeleri herkese açıksa kendi değerlendirmeniz dahil normal yolların hepsini kullanabilir (Madde 32(5)).");
  const ASSESSMENTS = {
    none: { ref: "Art. 32(1)", title: L("You can assess it yourself", "Kendiniz değerlendirebilirsiniz"), text: L(
      "Your product is in none of the listed classes. Your own assessment (internal control) is enough. You may also use an outside body.",
      "Ürününüz yasadaki özel sınıflardan birinde değil. Kendi değerlendirmeniz (iç kontrol) yeterlidir. İsterseniz bir dış kuruluşa da başvurabilirsiniz.") },
    I: { ref: "Art. 32(2)", title: L("For now, plan for an outside assessment", "Şimdilik dış değerlendirme planlayın"), text: L(
      "Class I (important product). The exception: you can assess it yourself if you apply harmonised standards, common specifications or a European certification scheme (at least \"substantial\") in full. If you apply them only in part, or none exist, a notified body is needed.",
      "Sınıf I (önemli ürün). İstisna: uyumlaştırılmış standartları, ortak şartnameleri ya da bir Avrupa sertifikasyonunu (en az \"substantial\") tam uygularsanız kendiniz değerlendirebilirsiniz. Kısmen uygularsanız ya da hiçbiri yoksa onaylanmış bir kuruluş gerekir."),
      notes: [L("On 24 December 2026 we found no harmonised standard for this law listed in the Official Journal. Check again before you plan.", "24 Aralık 2026'da bu yasa için Resmi Gazete'de yayımlanmış bir uyumlaştırılmış standart bulamadık. Plan yapmadan önce yeniden kontrol edin."), OSS],
      source: { name: L("Commission: CRA standardisation", "Komisyon: CRA standart çalışmaları"), url: STANDARDS } },
    II: { ref: "Art. 32(3)", title: L("An outside assessment is needed", "Dış kuruluş gerekir"), text: L(
      "Class II (important product). It takes a notified body or, where one exists, a European cybersecurity certificate of at least \"substantial\".",
      "Sınıf II (önemli ürün). Onaylanmış bir kuruluş ya da varsa en az \"substantial\" düzeyinde bir Avrupa siber güvenlik sertifikası gerekir."), notes: [OSS] },
    critical: { ref: "Art. 8(1), 32(4)", title: L("An outside body or a European certificate is needed", "Dış kuruluş ya da Avrupa sertifikası gerekir"), text: L(
      "Critical product. If the Commission has made a certificate mandatory for it, you need that certificate. If not, the ways of class II apply.",
      "Kritik ürün. Komisyon bu ürün için sertifikayı zorunlu kıldıysa o sertifika gerekir. Kılmadıysa sınıf II yolları geçerlidir.") },
    unsure: { ref: "Art. 7(1)", title: L("We cannot say yet", "Henüz söyleyemiyoruz"), text: L(
      "Do not assume that your own assessment is enough until the class of the product is clear. Check the other areas too. Compare its core function with the Commission's technical descriptions, or get expert help.",
      "Ürünün sınıfı netleşmeden kendi değerlendirmenizin yeteceğini varsaymayın. Diğer alanlara da bakın. Ürünün asıl işlevini Komisyon'un teknik tanımlarıyla karşılaştırın ya da uzman desteği alın."),
      source: { name: L("Technical descriptions, (EU) 2025/2392", "Teknik tanımlar, (AB) 2025/2392"), url: ACT } },
  };

  /**
   * The class of the product and who may assess it. `a.area` is an id of AREAS, "none" or "unsure";
   * the product type of an area is in `a["product-" + area]`. Anything not answered counts as not sure.
   */
  function assessment(a) {
    const area = AREAS.find((x) => x.id === a.area);
    const choice = area ? a[`product-${area.id}`] : a.area;
    const product = area?.products.find((p) => p.id === choice);
    const cls = product ? product.cls : a.area === "none" ? "none" : "unsure";
    return { cls, area, product, ...ASSESSMENTS[cls] };
  }

  /** when: "now" applies since 11 September 2026, "2027" from 11 December 2027, "good" is advice, not law. */
  const DUTIES = [
    { id: "report", when: "now", ref: "Art. 14",
      question: L("Does someone know what to do within 24 hours when a flaw in your product is being used by attackers?", "Ürününüzdeki bir açık saldırganlarca kullanılırsa ilk 24 saatte ne yapacağını bilen biri var mı?"),
      title: L("Prepare for the 24-hour report", "24 saatlik bildirime hazırlanın"),
      how: L("Name one person and a stand-in. Create a personal EU Login account with two-step sign-in for each of them now; ENISA advises registering on its platform only when you need to report. Print the plan below the reporting card, fill it in and keep it where both can find it.", "Bir sorumlu ve bir yedek belirleyin. Her biri için iki adımlı girişli kişisel bir EU Login hesabını şimdiden açın; ENISA, platforma yalnızca bildirim yapmanız gerektiğinde kaydolmanızı öneriyor. Bildirim kartının altındaki planı yazdırıp doldurun ve ikisinin de bulacağı yere koyun.") },
    { id: "design", when: "2027", ref: "Art. 13(1), Annex I Part I",
      question: L("Is security built into the product: safe default settings, access control, protected data, no known exploitable flaws at release?", "Güvenlik ürünün içinde mi: güvenli varsayılan ayarlar, erişim denetimi, korunan veriler, yayımlarken bilinen ve kullanılabilir açık olmaması?"),
      title: L("Build the product securely", "Ürünü güvenli tasarlayın"),
      how: L("Release without known exploitable flaws, with safe default settings, access control and protected data. Your risk assessment decides which points of Annex I Part I apply to you.", "Bilinen ve kullanılabilir açıkla piyasaya çıkmayın; güvenli varsayılan ayarlar, erişim denetimi ve veri koruması sağlayın. Annex I Part I'deki hangi maddelerin sizin için geçerli olduğunu risk değerlendirmeniz belirler.") },
    { id: "contact", when: "2027", ref: "Art. 13(17), Annex I Part II (6)",
      question: L("Is there a public address for security reports that someone reads?", "Güvenlik bildirimleri için herkese açık ve okunan bir adresiniz var mı?"),
      title: L("Publish one contact point for security reports", "Güvenlik bildirimleri için tek bir iletişim noktası yayımlayın"),
      how: L("Set up an address such as security@ that reaches a person, and put it on your website and in the product documents. Offer more than one way to reach you; a chatbot alone is not enough.", "security@ gibi, gerçek bir kişiye ulaşan bir adres açın; web sitenize ve ürün belgelerine koyun. Birden fazla iletişim yolu sunun; yalnızca sohbet robotu yetmez.") },
    { id: "policy", when: "2027", ref: "Art. 13(8), Annex I Part II (5)",
      question: L("Have you published a policy that says how you handle these reports?", "Bu bildirimleri nasıl ele aldığınızı anlatan bir politika yayımladınız mı?"),
      title: L("Publish a disclosure policy and follow it", "Bildirim politikası yayımlayın ve uygulayın"),
      how: L("Use the draft from the last step (Files). Change every promise you cannot keep before you publish it.", "Son adımdaki (Dosyalar) taslağı kullanın. Tutamayacağınız her sözü yayımlamadan önce değiştirin.") },
    { id: "sbom", when: "2027", ref: "Annex I Part II (1)",
      question: L("Do you have a machine-readable list of the components in your product (SBOM)?", "Ürününüzdeki hazır bileşenlerin makinece okunan bir listesi (SBOM) var mı?"),
      title: L("Keep a component list (SBOM)", "Bileşen listesi (SBOM) tutun"),
      how: L("Create it with every release, in a common machine-readable format (for example SPDX or CycloneDX), with at least the direct dependencies.", "Her sürümde, yaygın ve makinece okunan bir biçimde (örneğin SPDX ya da CycloneDX), en az doğrudan kullanılan bileşenlerle oluşturun."),
      note: L("The law names no tool or format. Two free, open source tools:", "Yasa belirli bir araç ya da biçim istemez. İki ücretsiz, açık kaynaklı araç:"),
      links: [
        { name: "Syft", url: "https://github.com/anchore/syft", use: L("one program to install; reads a folder or a container image", "tek bir program olarak kurulur; bir klasörü ya da konteyner imajını okur") },
        { name: "cdxgen", url: "https://github.com/CycloneDX/cdxgen", use: L("runs with Node.js; reads the dependency files of a source project, in many languages", "Node.js ile çalışır; kaynak projenin bağımlılık dosyalarını okur, birçok dili destekler") },
      ] },
    { id: "components", when: "2027", ref: "Art. 13(5)-(6)",
      question: L("Do you check components made by others, including open source, before you use them, and report the flaws you find in them?", "Başkalarının geliştirdiği bileşenleri (açık kaynak dahil) kullanmadan önce kontrol ediyor, bulduğunuz açıkları geliştiricisine bildiriyor musunuz?"),
      title: L("Check third-party components", "Hazır bileşenleri kontrol edin"),
      how: L("Before you add a component, check that it is still maintained and has no known flaw that puts your product at risk. If you find a flaw in one, tell its maintainer, and fix it in your product. According to the Commission's guidance (not binding), you do not have to tell them if you can confirm that they already know, or if nobody maintains the component any more. If you wrote a fix for it, share that with them too.", "Bir bileşeni eklemeden önce bakımının sürdüğünü ve ürününüzü riske atan bilinen bir açığı olmadığını kontrol edin. Bileşende açık bulursanız geliştiricisine bildirin ve kendi ürününüzde kapatın. Komisyon'un bağlayıcı olmayan rehberine göre, geliştiricinin açığı zaten bildiğini doğrulayabiliyorsanız ya da bileşenin bakımını artık kimse yapmıyorsa bildirmeniz gerekmez. Açık için bir düzeltme yazdıysanız onu da geliştiricisiyle paylaşın.") },
    { id: "updates", when: "2027", ref: "Art. 13(9), Annex I Part II (2), (7), (8)",
      question: L("Can you deliver security fixes to all users quickly, safely and free of charge?", "Güvenlik düzeltmelerini bütün kullanıcılara hızlı, güvenli ve ücretsiz ulaştırabiliyor musunuz?"),
      title: L("Deliver security updates free of charge", "Güvenlik güncellemelerini ücretsiz verin"),
      how: L("Have a secure update channel. Where possible, ship security fixes apart from new features. Keep each update available for at least 10 years, or for the rest of the support period if that is longer. Only for a product made to order for a business can you agree on something else about the price.", "Güvenli bir güncelleme yolu kurun. Mümkünse güvenlik düzeltmesini yeni özelliklerden ayrı yayımlayın. Her güncellemeyi en az 10 yıl, kalan destek süresi daha uzunsa o süre boyunca erişilebilir tutun. Ücret konusunda yalnızca bir işletmeye özel yapılan üründe farklı anlaşabilirsiniz.") },
    { id: "support", when: "2027", ref: "Art. 13(8), 13(19), Annex II (7)",
      question: L("Have you told users until which date the product gets security updates?", "Ürünün hangi tarihe kadar güvenlik güncellemesi alacağını kullanıcılara söylediniz mi?"),
      title: L("Set and publish the end of support", "Destek bitiş tarihini belirleyip yayımlayın"),
      how: L("It must match how long people are expected to use the product: at least five years, longer if they use it longer, shorter only if they use it for less. Show the month and year at the time of purchase, and write down how you chose them. The last step (Files) helps with both.", "Süre, ürünün beklenen kullanım süresine uymalı: en az beş yıl, daha uzun kullanılacaksa daha uzun, yalnızca daha kısa kullanılacaksa daha kısa. Ay ve yılı satın alma anında gösterin, nasıl seçtiğinizi de yazın. İkisi için de son adımda (Dosyalar) yardım var.") },
    { id: "userinfo", when: "2027", ref: "Art. 13(15)-(16), 13(18), Annex II",
      question: L("Do users get written information on who you are, how to set the product up securely, how to install updates and how to remove their data?", "Kullanıcılara kim olduğunuzu, ürünün nasıl güvenli kurulacağını, güncellemelerin nasıl yükleneceğini ve verilerin nasıl silineceğini yazılı olarak anlatıyor musunuz?"),
      title: L("Give users the required information", "Kullanıcıya zorunlu bilgileri verin"),
      how: L("On paper or online, in a language your users understand easily: what identifies the product, your contact details, intended use, known risks, secure setup, how to install updates and turn automatic ones off, and how to remove data at the end. Annex II has the full list, and there is a draft in the last step. Keep it available for at least 10 years, or for the support period if that is longer.", "Kâğıtta ya da internette, kullanıcının kolayca anlayacağı bir dilde: ürünü tanıtan bilgi, iletişim bilgileriniz, kullanım amacı, bilinen riskler, güvenli kurulum, güncellemelerin nasıl yükleneceği ve otomatik olanların nasıl kapatılacağı, kullanım bitince verilerin nasıl silineceği. Tam liste Annex II'de, bir taslak da son adımda. Bu bilgileri en az 10 yıl, destek süresi daha uzunsa o süre boyunca erişilebilir tutun.") },
    { id: "advisories", when: "2027", ref: "Annex I Part II (4)",
      question: L("After a fix, do you publish what the flaw was and what users should do?", "Bir açığı kapattıktan sonra ne olduğunu ve kullanıcının ne yapacağını yayımlıyor musunuz?"),
      title: L("Publish an advisory for each fixed flaw", "Kapatılan her açık için duyuru yayımlayın"),
      how: L("Say which versions are affected, how serious it is and how to update. Keep a public list. There is a draft below the message to your users.", "Etkilenen sürümleri, ciddiyetini ve nasıl güncelleneceğini yazın. Herkese açık bir liste tutun. Kullanıcılarınıza mesajın altında bir taslak var.") },
    { id: "tests", when: "2027", ref: "Annex I Part II (3)",
      question: L("Do you test the security of the product regularly?", "Ürünün güvenliğini düzenli olarak test ediyor musunuz?"),
      title: L("Test security regularly", "Güvenliği düzenli test edin"),
      how: L("For example, scan dependencies on every change and review the product on a fixed schedule.", "Örneğin her değişiklikte bileşenleri tarayın ve ürünü belirli aralıklarla gözden geçirin.") },
    { id: "docs", when: "2027", ref: "Art. 13(2)-(4), 13(12)-(13), 32, Annex VII",
      question: L("Do you have a written risk assessment and technical file for the product?", "Ürün için yazılı bir risk değerlendirmeniz ve teknik dosyanız var mı?"),
      title: L("Write the risk assessment and technical file", "Risk değerlendirmesi ve teknik dosya hazırlayın"),
      how: L("This is the largest part: it also leads to the EU declaration of conformity and the CE mark. Some product types (Annex III and IV, for example password managers, VPNs and browsers) may need an outside assessment. Start early and get expert help.", "En büyük iş budur; AB uygunluk beyanına ve CE işaretine de temel olur. Bazı ürün türleri (Annex III ve IV; örneğin parola yöneticisi, VPN, tarayıcı) dış değerlendirme gerektirebilir. Erken başlayın ve uzman desteği alın.") },
    { id: "securitytxt", when: "good", ref: "RFC 9116",
      question: L("Does your website have a security.txt file?", "Web sitenizde security.txt dosyası var mı?"),
      title: L("Add a security.txt file", "security.txt dosyası ekleyin"),
      how: L("Upload the file from the last step (Files) to /.well-known/security.txt. The CRA does not ask for it; ENISA recommends it.", "Son adımdaki (Dosyalar) dosyayı /.well-known/security.txt adresine yükleyin. Yasa bunu istemiyor; ENISA öneriyor.") },
  ];

  /** Duties that only matter when something happens. Nobody can tick them off in advance, so they have no question and no status. */
  const LATER = [
    { ref: "Art. 13(14)", text: L("When you change the design or features of a product that is part of a series of production, or how you develop or produce it, check whether your assessment and technical file are still right. Do the same when a harmonised standard, European cybersecurity certification scheme or common specification you rely on changes. Have a fixed routine for this from the start, so that the product stays in line with this law.", "Seri üretimin parçası olan bir ürünün tasarımını ya da özelliklerini veya onu geliştirme ya da üretme biçiminizi değiştirdiğinizde, değerlendirmenizin ve teknik dosyanızın hâlâ doğru olup olmadığını kontrol edin. Dayandığınız bir uyumlaştırılmış standart, Avrupa siber güvenlik sertifika programı ya da ortak şartname değiştiğinde de aynısını yapın. Ürünün yasaya uygun kalması için bunu baştan düzenli bir yönteme bağlayın.") },
    { ref: "Art. 13(21)", text: L("From the day the product is on the EU market until support ends: if you know, or have reason to believe, that the product or your processes do not meet Annex I, act immediately. Correct it or, where appropriate, stop it from being supplied further (withdrawal) or get it back from users (recall).", "Ürünün AB pazarına çıktığı günden destek bitene kadar: ürünün ya da süreçlerinizin Annex I'e uymadığını biliyorsanız ya da böyle düşünmek için nedeniniz varsa hemen harekete geçin. Sorunu giderin ya da duruma göre ürünün sunulmasını durdurun (piyasadan çekme) veya ürünü kullanıcılardan geri alın (geri çağırma).") },
    { ref: "Art. 13(22)", text: L("If a market surveillance authority asks for it and gives its reasons, hand over the information and documents that show that the product and your processes meet Annex I, on paper or electronically, in a language the authority understands easily. If it asks, also work with it on measures against the risks of the product.", "Bir piyasa gözetimi makamı gerekçesini bildirerek isterse, ürünün ve süreçlerinizin Annex I'e uyduğunu gösteren bilgi ve belgeleri kâğıt üzerinde ya da elektronik olarak, makamın kolayca anlayacağı bir dilde verin. Makam isterse ürünün risklerine karşı alınan önlemlerde de onunla iş birliği yapın.") },
    { ref: "Art. 13(23)", text: L("If your company closes and can therefore no longer meet its duties under this law, tell the market surveillance authorities before it closes and, as far as possible, your users.", "Şirketiniz kapanıyor ve bu yüzden yasadaki yükümlülüklerini artık yerine getiremeyecekse, kapanmadan önce piyasa gözetimi makamlarına ve mümkün olduğunca kullanıcılarınıza haber verin.") },
  ];

  /** The duties with the answer to each: "yes", "no", "unsure", or "open" when it was not answered. */
  const checklist = (a) => DUTIES.map((d) => ({ ...d, status: ["yes", "no", "unsure"].includes(a[d.id]) ? a[d.id] : "open" }));

  const line = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
  // company text goes into Markdown: keep it text, whatever is typed
  const md = (value) => line(value).replace(/[\\`*_[\]<>|#~]/g, "\\$&");

  // at the start of a line, "3. Nesil" or "- Acme" would become a list
  const lineStart = (text) => text.replace(/^(\d+)([.)])(?=\s|$)/, "$1\\$2").replace(/^[+-](?=\s|$)/, "\\$&");

  function https(value) {
    try {
      const url = new URL(line(value));
      return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
    } catch {
      return null;
    }
  }
  // \p{Cf}: invisible characters that come along when an address is copied
  const email = (value) => (/^[^\s\p{Cf}@<>"(),:;[\]\\]+@(?:[^\s\p{Cf}@<>"(),:;[\]\\/?#.]+\.)+[^\s\p{Cf}@<>"(),:;[\]\\/?#.]+$/u.test(line(value)) ? line(value) : null);
  const days = (value) => (/^[1-9]\d{0,2}$/.test(line(value)) ? Number(line(value)) : null);

  /** The names of the fields that are missing or wrong, for the two files. */
  function problems(a) {
    const wrong = [];
    if (!line(a.company)) wrong.push("company");
    if (!line(a.products)) wrong.push("products");
    if (!email(a.email)) wrong.push("email");
    const site = https(a.site);
    if (!site) wrong.push("site");
    for (const f of ["formUrl", "policyUrl"]) if (line(a[f]) && !https(a[f])) wrong.push(f);
    for (const f of ["ackDays", "triageDays", "updateDays", "fixDays"]) if (!days(a[f])) wrong.push(f);
    return wrong;
  }

  const date = (d) => d.toISOString().slice(0, 10);

  // the policy carries the date on the calendar of the user, not the UTC date
  const localDate = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

  /** RFC 9116 file. Expires in 11 months: the RFC recommends less than a year. */
  const expiry = (now) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 11, Math.min(now.getUTCDate(), 28)));

  function securityTxt(a, now) {
    const expires = expiry(now);
    const lines = [`Contact: mailto:${encodeURIComponent(email(a.email)).replace(/%40/g, "@")}`, `Expires: ${date(expires)}T00:00:00Z`];
    // RFC 9116, 2.5.3: the order is the order of preference. Email comes first: it needs no account and is always there
    if (https(a.formUrl)) lines.splice(1, 0, `Contact: ${https(a.formUrl)}`);
    if (https(a.policyUrl)) lines.push(`Policy: ${https(a.policyUrl)}`);
    lines.push(`Preferred-Languages: ${a.turkish ? "en, tr" : "en"}`);
    lines.push(`Canonical: ${new URL("/.well-known/security.txt", https(a.site)).href}`);
    return lines.join("\n") + "\n";
  }

  // RFC 5545, 3.1: a line has at most 75 bytes; the rest goes on lines that start with a space
  function fold(line) {
    const bytes = new TextEncoder();
    let out = "", size = 0;
    for (const char of line) {
      const n = bytes.encode(char).length;
      if (size + n > 75) { out += "\r\n "; size = 1; }
      out += char;
      size += n;
    }
    return out;
  }

  /** All-day events for a calendar (RFC 5545). The renewal of security.txt is in it only when that file can be made. */
  function calendar(a, now, lang) {
    const compact = (d) => date(d).replace(/-/g, "");
    const text = (value) => value[lang].replace(/[\\;,]/g, "\\$&");
    const event = (id, day, title, description) => ["BEGIN:VEVENT", `UID:${id}-${compact(day)}@resilkit`,
      `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${compact(day)}`,
      `SUMMARY:${text(title)}`, `DESCRIPTION:${text(description)}`, "END:VEVENT"];
    const renew = expiry(now);
    const expires = date(renew);
    renew.setUTCDate(renew.getUTCDate() - 14);
    const period = scope(a).duties ? support(a) : null;
    const product = line(a.supportProduct);
    // six full months before the end, always on the first day of a month
    const remind = period && new Date(Date.UTC(period.end.getUTCFullYear(), period.end.getUTCMonth() - 5, 1));
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//resilkit//EN",
      ...(problems(a).length ? [] : event("security-txt", renew,
        L("Renew security.txt", "security.txt dosyasını yenileyin"),
        L(`The file expires on ${expires}. Make a new one and upload it to /.well-known/security.txt.`, `Dosyanın süresi ${expires} tarihinde doluyor. Yenisini oluşturup /.well-known/security.txt adresine yükleyin.`))),
      ...event("cra", new Date(Date.UTC(2027, 11, 11)),
        L("Cyber Resilience Act: the main duties start", "Siber Dayanıklılık Yasası: ana yükümlülükler başlıyor"),
        L("From this day the main duties of Regulation (EU) 2024/2847 apply (Art. 71(2)).", "(AB) 2024/2847 sayılı Tüzüğün ana yükümlülükleri bu günden itibaren geçerlidir (Madde 71(2)).")),
      // a reminder for a day that has passed would only be noise
      ...(period && date(remind) >= date(now) ? event("support-end", remind,
        L("Security support ends in six months", "Güvenlik desteği altı ay sonra bitiyor"),
        L(`Support${product ? ` for ${product}` : ""} ends on ${period.until.en}. Tell your users in time, and prepare the notice in the product where that is technically feasible (Art. 13(19)).`, `${product ? `${product}: destek` : "Destek"} ${period.until.tr} tarihinde bitiyor. Kullanıcılarınıza zamanında haber verin ve teknik olarak mümkünse ürünün içinde gösterilecek bildirimi hazırlayın (Madde 13(19)).`)) : []),
      "END:VCALENDAR", ""].map(fold).join("\r\n");
  }

  /** Disclosure policy in Markdown, adapted from ENISA's template (CC BY 4.0). In English: reporters come from everywhere. */
  function policy(a, now) {
    const c = md(a.company);
    const within = (n) => (n === 1 ? "within 1 day" : `within ${n} days`);
    const every = (n) => (n === 1 ? "every day" : `every ${n} days`);
    return `# Vulnerability disclosure policy

- Organisation: ${c}
- Effective date: ${localDate(now)}
- Version: 1.0

## 1. Our commitment

${lineStart(c)} takes the security of its products seriously. If you find a possible security problem, please tell us. We review every report, work with the reporter where needed, and fix confirmed vulnerabilities as quickly as we can.

## 2. Scope

In scope: ${md(a.products)}

Reports about versions that are no longer supported are welcome too. Problems in a third-party component of our product can be reported to us; we pass them on to its maintainer.

Not authorised under this policy: testing systems that ${c} does not own or control, physical attacks, and social engineering of our staff.

## 3. How to report

Send an email to <${email(a.email)}>${https(a.formUrl) ? ` or use our [report form](<${https(a.formUrl)}>)` : ""}${a.turkish ? ", in English or Turkish" : ", in English"}.

Please include:

- the product and version
- what the problem is and what an attacker could do with it
- the steps to reproduce it
- how we can reach you (you may stay anonymous, but then we cannot ask questions or send updates)

Send only the personal data that is needed. Please do not send data of other people.

## 4. Rules for testing

- Do only what is needed to show the vulnerability.
- Do not access, change, delete or copy data that is not yours. If you reach such data by accident, stop and tell us.
- Do not disrupt our services, and do not run denial-of-service tests.
- Do not publish details before we have agreed on a date with you.

## 5. What you can expect from us

| Step | Our target |
| --- | --- |
| We confirm that we received your report | ${within(days(a.ackDays))} |
| First assessment | ${within(days(a.triageDays))} |
| Status update | at least ${every(days(a.updateDays))} until the case is closed |
| Fix or mitigation | ${within(days(a.fixDays))} |

If we need more time, we tell you why and agree on a new date with you.

## 6. Legal notice

${lineStart(c)} will not take legal action against people who act in good faith and make an effort to follow this policy. We consider research that follows it to be authorised.

This covers only our own systems and our own claims. It does not release anyone from the law or from the rights of third parties.

## 7. Publication

We publish an advisory once a security update is available. In duly justified cases we wait until users have had the possibility to apply it. Where necessary we share information with suppliers, security incident response teams and authorities. When a vulnerability is being exploited, this can go faster.

## 8. Recognition

With your consent we name you in the advisory. There is no right to a payment or reward.

## 9. Personal data

We treat your details as confidential and share them only where the law requires it. We process personal data in reports under the applicable data protection law.

---

Adapted from the [ENISA CVD policy template](https://www.enisa.europa.eu/sites/default/files/2026-10/Technical%20Advisory%20on%20security.txt%20CVD%20Policies%20and%20Security%20Advisories%20Public%20Consultation.pdf) (public consultation draft, October 2026), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Shortened and changed.
`;
  }

  /** Reporting deadlines of Art. 14, in order. */
  const DEADLINES = [
    { mark: L("24 h", "24 sa"), time: L("without delay, at the latest within 24 hours", "gecikmeden, en geç 24 saat içinde"), what: L("Early warning: what happened and, if you know, in which EU countries the product is sold or offered. For an incident, also whether an unlawful or malicious act is suspected", "İlk uyarı: ne oldu ve biliyorsanız ürün hangi AB ülkelerinde sunuluyor. Olayda ayrıca yasa dışı ya da kötü niyetli bir eylemden şüphelenip şüphelenmediğiniz"), ref: "Art. 14(2)(a), 14(4)(a)" },
    { mark: L("72 h", "72 sa"), time: L("without delay, at the latest within 72 hours", "gecikmeden, en geç 72 saat içinde"), what: L("Notification: the product, the kind of flaw or incident, what you did and what users can do", "Bildirim: ürün, açığın ya da olayın türü, sizin yaptıklarınız ve kullanıcının yapabilecekleri"), ref: "Art. 14(2)(b), 14(4)(b)" },
    { mark: L("14 days", "14 gün"), time: L("within 14 days after a fix or workaround is available", "düzeltme ya da geçici önlem hazır olduktan sonra 14 gün içinde"), what: L("Final report about an exploited vulnerability", "Kullanılan açık için son rapor"), ref: "Art. 14(2)(c)" },
    { mark: L("1 month", "1 ay"), time: L("within one month after the 72-hour notification", "72 saatlik bildirimden sonra bir ay içinde"), what: L("Final report about a severe incident", "Ciddi olay için son rapor"), ref: "Art. 14(4)(c)" },
    { mark: L("Notify", "Haber"), time: L("after you become aware", "öğrendikten sonra"), what: L("Tell the affected users and say what they can do", "Etkilenen kullanıcılara haber verin ve ne yapabileceklerini söyleyin"), ref: "Art. 14(8)" },
  ];

  // field names and required fields as in version 1.8 of the glossary (21 December 2026)
  const GLOSSARY = "https://www.enisa.europa.eu/topics/product-security/single-reporting-platform-srp/cra-srp-glossary2";

  /**
   * Six drafts for the ENISA platform, as plain text: what Art. 14(2) and 14(4) ask for, under the field names of the form.
   * They also work when company and product are not filled in.
   */
  function reports(a) {
    const products = line(a.products);
    // mark: "*" for what the form requires at this step, otherwise when the law asks for it; max: the length the form accepts
    const field = (name, mark, gap, max) => `${name} ${mark === "*" ? "*" : `(${mark})`}: ${gap}${max ? ` (max. ${max} characters)` : ""}`;
    const first = (type, event) => [
      field("Notification type", "*", type),
      field("Title", "*", "[product, version and problem in one line]", 255),
      field("Summary", "*", "[what happened, which product and version, the known impact, what users can do now]", 4000),
      field("Manufacturer name", "*", `${line(a.company) || "[your company]"} (filled in by the platform; only check it)`),
      field("Product name", "*", products ? `[which one is affected: ${products}]` : "[official name of the product]", 255),
      field("Product version", "*", "[all affected versions, for example 4.0 to 4.2.1]", 255),
      field("Member States where product available", "*", "[EU countries where you know the product is available]"),
      field(`Date and time when you became aware of the ${event}`, "*", "[date, time and time zone]"),
    ];
    const measures = [
      field("Corrective or mitigating measures taken", "where available", "[what you have done so far, with dates]", 2000),
      field("Corrective or mitigating measures that users can take", "where available", "[steps for users, for example a workaround]", 4000),
      field("Considered sensitivity of information", "where applicable", "[which detail is sensitive, and what could happen if it becomes known]", 255),
    ];
    const lastMeasures = [
      field("Corrective or mitigating measures taken", "*", "[everything you have done, with dates]", 2000),
      field("Corrective or mitigating measures that users can take", "*", "[the update to install, and what to do until then]", 4000),
    ];
    const in24 = "without delay, at the latest 24 hours after you became aware";
    const in72 = "without delay, at the latest 72 hours after you became aware";
    const draft = (kind, stage, title, deadline, ref, fields) => ({
      kind, stage, name: `${kind}-${stage}.txt`,
      text: `${title}\nDeadline: ${deadline} (${ref})\n* = the ENISA form requires it at this step. "Where available" and "where applicable" = the law asks for it if you have it or if it applies.\n\n${fields.join("\n\n")}\n`,
    });
    return [
      draft("vulnerability", "24h", "EARLY WARNING: actively exploited vulnerability", in24, "Art. 14(2)(a)", first("Actively Exploited Vulnerability", "Actively Exploited Vulnerability")),
      draft("vulnerability", "72h", "72-HOUR NOTIFICATION: actively exploited vulnerability", in72, "Art. 14(2)(b)", [
        field("General information", "*", "[the product; what kind of vulnerability it is; how attackers use it, as far as you know]", 4000), ...measures]),
      draft("vulnerability", "final", "FINAL REPORT: actively exploited vulnerability", "at the latest 14 days after a fix or workaround is available", "Art. 14(2)(c)", [
        field("Description of the severity of the vulnerability", "*", "[what the vulnerability is, how severe it is and why]", 4000),
        field("Description of the impact of the vulnerability", "*", "[affected systems, data and users]", 4000),
        field("Malicious actor that has exploited/is exploiting the vulnerability", "where available; then the form requires it", "[what you know for certain]", 100),
        field("Details about the security update/corrective measure available", "*", "[version, what it changes, where users get it]", 2000),
        field("Date when corrective or mitigating measure has been available", "*", "[date, time and time zone]"), ...lastMeasures]),
      draft("incident", "24h", "EARLY WARNING: severe incident", in24, "Art. 14(4)(a)", [...first("Severe Incident", "incident"),
        field("Incident is suspected of unlawful or malicious acts", "*", "[Yes, No or Unknown; if yes, say why]")]),
      draft("incident", "72h", "72-HOUR NOTIFICATION: severe incident", in72, "Art. 14(4)(b)", [
        field("General information, about the nature of the incident", "*", "[what happened, and what in the product is affected]", 4000),
        field("Initial assessment of the incident", "*", "[how severe it looks, who and what is affected; keep confirmed facts apart from open questions]", 4000), ...measures]),
      draft("incident", "final", "FINAL REPORT: severe incident", "at the latest one month after you sent the 72-hour notification", "Art. 14(4)(c)", [
        field("Detailed description of the severity of the incident", "*", "[what happened in order, how severe it was and why]", 4000),
        field("Detailed description of the impact of the incident", "*", "[effect on the product, data, functions and users]", 4000),
        field("Type of threat or root cause that is likely to have triggered the incident", "*", "[most likely cause; say so if it is not certain]", 255),
        field("Applied and ongoing mitigation measures", "*", "[what is done, and what is still going on]", 4000), ...lastMeasures]),
    ];
  }

  /**
   * Drafts of the message to users (Art. 14(8)), as plain text. In both languages, whatever the page shows:
   * it goes to customers, not to the ENISA platform. They also work when step 3 is empty.
   */
  function userNotices(a) {
    const company = line(a.company);
    const products = line(a.products);
    const ways = [email(a.email), https(a.formUrl)].filter(Boolean).join(" | ");
    return [
      { lang: "en", name: "user-notice-en.txt", text: `Subject: Security notice for ${products || "[product]"}

Affected: ${products ? `[which of these, with versions: ${products}]` : "[product and affected versions]"}

What happened:
[the vulnerability or incident in plain words, and what it can mean for you]

What you should do now:
[the steps, for example the version to install or a workaround; if there is nothing to do, say so]

Next update:
[when you will write again]

Contact us: ${ways || "[email address or report form]"}

${company || "[your company]"}
` },
      { lang: "tr", name: "user-notice-tr.txt", text: `Konu: ${products || "[ürün]"} için güvenlik duyurusu

Etkilenen: ${products ? `[bunlardan hangisi, sürümleriyle: ${products}]` : "[ürün ve etkilenen sürümler]"}

Ne oldu:
[açığı ya da olayı sade bir dille ve sizin için ne anlama gelebileceğini yazın]

Şimdi ne yapmalısınız:
[adımlar, örneğin yüklenecek sürüm ya da geçici önlem; yapılacak bir şey yoksa bunu yazın]

Sonraki bilgilendirme:
[bir sonraki mesajı ne zaman yazacağınız]

Bize ulaşın: ${ways || "[e-posta adresi ya da bildirim formu]"}

${company || "[şirketiniz]"}
` },
    ];
  }

  /**
   * Drafts of the advisory for a fixed flaw (Annex I Part II (4)), as plain text in both languages, like the message to users.
   * That one is for an exploited flaw or a severe incident; this one is for every flaw that was fixed.
   */
  function advisories(a) {
    const company = line(a.company);
    const products = line(a.products);
    const ways = [email(a.email), https(a.formUrl)].filter(Boolean).join(" | ");
    return [
      { lang: "en", name: "security-advisory-en.txt", text: `Security advisory [number, for example 2027-001]: [short name of the flaw]
${company || "[your company]"}

Published: [date]
Last changed: [date and what changed; remove this line in the first version]

Affected product and versions:
${products ? `[which of these, with every affected version: ${products}]` : "[product and every affected version]"}

Fixed in:
[version, and the date it became available]

What was wrong:
[the flaw in plain words; leave out details that help attackers while users are still updating]

What it can mean for you:
[what an attacker could do, and under which conditions]

Severity:
[critical, high, medium or low, and why]
[optional: CVE number, CVSS score with its version; remove this line if you have none]

What you should do:
[how to get and install the update, step by step; what helps until then]

Thanks to:
[who found the flaw, only with their consent; otherwise remove this part]

Contact: ${ways || "[email address or report form]"}
` },
      { lang: "tr", name: "security-advisory-tr.txt", text: `Güvenlik duyurusu [numara, örneğin 2027-001]: [açığın kısa adı]
${company || "[şirketiniz]"}

Yayım tarihi: [tarih]
Son değişiklik: [tarih ve ne değişti; ilk sürümde bu satırı silin]

Etkilenen ürün ve sürümler:
${products ? `[bunlardan hangisi, etkilenen bütün sürümleriyle: ${products}]` : "[ürün ve etkilenen bütün sürümler]"}

Düzeltilen sürüm:
[sürüm ve yayımlandığı tarih]

Sorun neydi:
[açığı sade bir dille yazın; kullanıcılar güncellerken saldırganların işine yarayacak ayrıntıları yazmayın]

Sizin için ne anlama gelebilir:
[bir saldırgan ne yapabilirdi ve hangi koşullarda]

Ciddiyeti:
[kritik, yüksek, orta ya da düşük, nedeniyle birlikte]
[isteğe bağlı: CVE numarası, sürümüyle birlikte CVSS puanı; yoksa bu satırı silin]

Ne yapmalısınız:
[güncellemenin nasıl alınıp kurulacağı, adım adım; o zamana kadar ne işe yarar]

Teşekkür:
[açığı bulan kişi, yalnızca izniyle; yoksa bu bölümü silin]

İletişim: ${ways || "[e-posta adresi ya da bildirim formu]"}
` },
    ];
  }

  /**
   * The plan for the company itself, as plain text to print: who does what when a report or an incident comes in (Art. 13(8) and 14).
   * Names and numbers are written in by hand, so the page never asks for them. It also works when the last step is empty.
   * Lines stay below 97 characters and the whole below 65 lines: it has to fit on one printed page.
   */
  function plan(a, lang) {
    const t = (en, tr) => (lang === "tr" ? tr : en);
    const gap = "__________";
    const [early, second, flaw, incident] = DEADLINES.map((d) => d.time[lang]);
    const number = (value) => days(value) ?? "____";
    const inDays = (value) => t(`within ${number(value)} ${days(value) === 1 ? "day" : "days"}`, `${number(value)} gün içinde`);
    const ways = [email(a.email), https(a.formUrl)].filter(Boolean).join(" | ");
    const person = (role) => `${role.padEnd(30)} ${gap}${gap}${gap}  ${t("Phone", "Telefon")}: ${gap}${gap}`;
    return `${t("PLAN FOR SECURITY REPORTS AND INCIDENTS", "GÜVENLİK BİLDİRİMİ VE OLAY PLANI")}
${t("Company", "Şirket")}: ${line(a.company) || gap + gap}
${t("Products", "Ürünler")}: ${line(a.products) || gap + gap}
${t("Tried with an invented case on", "Uydurma bir olayla denendiği tarih")}: ${gap}   ${t("Next time", "Sonraki deneme")}: ${gap}

1. ${t("WHO", "KİM")}
${person(t("Responsible", "Sorumlu"))}
${person(t("Stand-in", "Yedek"))}
${person(t("Decides whether we report", "Bildirime karar veren"))}
${person(t("Writes to the users", "Kullanıcılara yazan"))}
[ ] ${t("Both the responsible person and the stand-in have an EU Login with two-step sign-in", "Sorumlunun ve yedeğin iki adımlı girişli EU Login hesabı var")}

2. ${t("SOMETHING COMES IN", "BİR BİLDİRİM YA DA ŞÜPHE GELDİ")}
${t("It arrives at", "Geldiği yer")}: ${ways || gap + gap}
${t("Read by", "Okuyan")}: ${gap}${gap}   ${t("At weekends and on holidays", "Hafta sonu ve tatilde")}: ${gap}${gap}
[ ] ${t("Write down who reported what. Date and time", "Kimin ne bildirdiğini yazın. Tarih ve saat")}: ${gap}${gap}
[ ] ${t(`Confirm to the reporter ${inDays(a.ackDays)}, first assessment ${inDays(a.triageDays)}`, `Bildirene ${inDays(a.ackDays)} yanıt verin, ilk değerlendirmeyi ${inDays(a.triageDays)} yapın`)}
[ ] ${t("Go to part 3 IMMEDIATELY. That check does not wait for the days above", "HEMEN 3. bölüme geçin. O kontrol yukarıdaki günleri beklemez")}

3. ${t("DO WE HAVE TO REPORT IT?", "BİLDİRMEMİZ GEREKİYOR MU?")}
[ ] ${t("Attackers are using a flaw in our product", "Saldırganlar ürünümüzdeki bir açığı kullanıyor")}
[ ] ${t("An incident harms, or can harm, how our product protects important data or functions", "Bir olay, ürünümüzün önemli verileri ya da işlevleri korumasını bozdu ya da bozabilir")}
[ ] ${t("An incident brought, or can bring, malicious code into our product or to a user", "Bir olay, ürünümüze ya da bir kullanıcının sistemine zararlı kod soktu ya da sokabilir")}
${t("ONE box is reasonably certain: report. The clock starts at that moment, not when we decide.", "BİRİNDEN makul ölçüde eminsek: bildirin. Süre karar verince değil, emin olduğumuz an başlar.")}
${t("We became aware on (date, time)", "Öğrendiğimiz an (tarih, saat)")}: ${gap}${gap}   ${t("Decided by", "Karar veren")}: ${gap}${gap}
${t("NONE of them: go to part 5. Ask again when something new is known. Why not", "HİÇBİRİ değilse: 5. bölüme geçin, yeni bilgi gelince yeniden sorun. Neden değil")}:
${gap.repeat(9)}

4. ${t("REPORT (ENISA Single Reporting Platform)", "BİLDİRİN (ENISA Tek Bildirim Platformu)")}
${t("Address", "Adres")}: enisa.europa.eu/topics/product-security/single-reporting-platform-srp
${t("Country of our CSIRT", "CSIRT'imizin ülkesi")}: ${gap}${gap}   ${t("Phone", "Telefon")}: ${gap}${gap}
${t("The first two are counted from the moment in part 3:", "İlk ikisi 3. bölümdeki andan sayılır:")}
[ ] ${t("Early warning", "İlk uyarı")}: ${early}
    ${t("Due", "En geç")}: ${gap}${gap}   ${t("Sent", "Gönderildi")}: ${gap}${gap}
[ ] ${t("Notification", "Bildirim")}: ${second}
    ${t("Due", "En geç")}: ${gap}${gap}   ${t("Sent", "Gönderildi")}: ${gap}${gap}
[ ] ${t("Tell the affected users what they can do, as soon as possible. Sent", "Etkilenen kullanıcılara ne yapabileceklerini en kısa sürede yazın. Gönderildi")}: ${gap}
[ ] ${t("Final report. Due", "Son rapor. En geç")}: ${gap}${gap}   ${t("Sent", "Gönderildi")}: ${gap}${gap}
    ${t("Exploited flaw", "Kullanılan açık")}: ${flaw}
    ${t("Severe incident", "Ciddi olay")}: ${incident}
${t("Details are missing? Send what we know in time. Platform down? Report when it is back;", "Ayrıntı eksikse bildiğimizi süresinde gönderin. Platform kapalıysa açılınca bildirin;")}
${t("if it is urgent, call the CSIRT too.", "durum acilse CSIRT'i de arayın.")}

5. ${t("FIX AND PUBLISH", "DÜZELTİN VE DUYURUN")}
[ ] ${t(`Fix or workaround. Our target: ${inDays(a.fixDays)}, much faster if attackers use it`, `Düzeltme ya da geçici önlem. Hedef: ${inDays(a.fixDays)}, saldırganlar kullanıyorsa daha hızlı`)}
    ${t("Ready on (for an exploited flaw, the 14 days start here)", "Hazır olduğu tarih (kullanılan açıkta 14 gün buradan başlar)")}: ${gap}${gap}
[ ] ${t("The flaw is in a component: tell its maintainer, unless they already know", "Açık hazır bir bileşendeyse geliştiricisine bildirin; zaten biliyorsa gerekmez")}
[ ] ${t(`Tell the reporter how it is going, every ${days(a.updateDays) === 1 ? "day" : `${number(a.updateDays)} days`}`, `Bildirene ${days(a.updateDays) === 1 ? "her gün" : `${number(a.updateDays)} günde bir`} durumu yazın`)}
[ ] ${t("Update released: publish what was fixed and what users should do", "Güncelleme çıkınca neyin düzeldiğini ve kullanıcının ne yapacağını yayımlayın")}

6. ${t("AFTERWARDS", "SONRASINDA")}
[ ] ${t("What do we change, in the product and in this plan?", "Üründe ve bu planda neyi değiştiriyoruz?")} ${gap.repeat(4)}
[ ] ${t("Risk assessment updated", "Risk değerlendirmesi güncellendi")}

${t("Other laws can ask for reports of their own, for example the GDPR (personal data) or NIS2.", "Başka yasalar da ayrı bildirim isteyebilir, örneğin GDPR (kişisel veri) ya da NIS2.")}
${t("Based on Regulation (EU) 2024/2847, Art. 13(8) and 14. A guide, not legal advice.", "Kaynak: (AB) 2024/2847 sayılı Tüzük, Madde 13(8) ve 14. Rehberdir, hukuki danışmanlık değildir.")}
`;
  }

  const NOT_YET = `DRAFT, NOT A DECLARATION. Do not sign it or give it to anyone before
- the conformity assessment is done (Art. 32), and it has shown that the product and your processes meet Annex I
- the technical file is complete (Art. 31)
By drawing up the declaration, the manufacturer takes responsibility for the compliance of the product (Art. 28(4)).
Fill in or remove everything in [brackets], then delete these lines.`;

  /**
   * The EU declaration of conformity with the points of Annex V, and the simplified one of Annex VI. In English: the wording is that of the law.
   * The top says that it is not one yet, whatever the answers are.
   */
  function declarations(a) {
    const company = line(a.company) || "[name of the manufacturer]";
    const product = line(a.products) ? `[the product, or the variants this declaration covers, with type and version: ${line(a.products)}]` : "[name, type and version of the product]";
    return [
      { name: "declaration-of-conformity-draft.txt", kind: "full", text: `${NOT_YET}

EU DECLARATION OF CONFORMITY
Regulation (EU) 2024/2847, Art. 28 and Annex V

1. Product (name, type and anything else that identifies it without doubt): ${product} [for example a model, batch or serial number]

2. Manufacturer or its authorised representative (name and address): ${company}, [postal address]

3. This declaration of conformity is issued under the sole responsibility of the manufacturer. [Annex V writes "provider"; delete this note]

4. Object of the declaration (so that the product can be traced; a photograph may be added where appropriate): [description of the product, with the versions this declaration covers]

5. [Use this point as it is, only if the conformity assessment has shown it, and then delete this note. If it has not, do not draw up this declaration]
The object of the declaration described above is in conformity with the relevant Union harmonisation legislation: Regulation (EU) 2024/2847 (OJ L, 2024/2847, 20.11.2024). The fulfilment of the applicable essential cybersecurity requirements set out in Annex I to that Regulation has been demonstrated.
[Every other EU law that asks for a declaration for this product, with its publication reference, for example Directive 2014/53/EU (OJ L 153, 22.5.2014, p. 62) for a device with radio]

6. Harmonised standards, common specifications or cybersecurity certification used, in relation to which conformity is declared: [number, title and date of each one, or "none"]

7. Notified body, where applicable: [name and number], performed [description of the assessment procedure] and issued the certificate [number and date] [remove this point if no notified body was involved]

8. Additional information: [anything else, or "none"]

Signed for and on behalf of: ${company}
Place and date of issue: [place, date]
Name, function: [name, function]
Signature: [signature]
` },
      { name: "simplified-declaration-draft.txt", kind: "simple", text: `${NOT_YET}
It also needs the full declaration to be online already, at the exact address below (Art. 13(20)).

SIMPLIFIED EU DECLARATION OF CONFORMITY
Regulation (EU) 2024/2847, Art. 13(20) and Annex VI

[Use the next sentence as it is, only if the conformity assessment has shown it, and then delete this note. If it has not, do not draw up this declaration]
Hereby, ${company} declares that the product with digital elements type ${product} is in compliance with Regulation (EU) 2024/2847 (OJ L, 2024/2847, 20.11.2024, ELI: http://data.europa.eu/eli/reg/2024/2847/oj).
The full text of the EU declaration of conformity is available at the following internet address: [exact address of the full declaration]
` },
    ];
  }

  /**
   * The end of support from the day of placing on the market and the expected years of use, or null.
   * Art. 13(8): the period follows the expected use. Five years is the minimum, unless the use is shorter,
   * so the expected years are the period in both cases. It runs to the end of the month: never too short.
   * `old` marks a day before 11 December 2027: such a product needs no period unless it is substantially modified later (Art. 69(2)).
   */
  function support(a) {
    const from = new Date(`${line(a.supportFrom)}T00:00:00Z`);
    const years = /^[1-9]\d?$/.test(line(a.supportYears)) ? Number(line(a.supportYears)) : 0;
    if (!years || !/^20[2-9]\d-\d\d-\d\d$/.test(line(a.supportFrom)) || Number.isNaN(from.getTime()) || date(from) !== line(a.supportFrom)) return null;
    const end = new Date(Date.UTC(from.getUTCFullYear() + years, from.getUTCMonth() + 1, 0));
    const text = (d) => Object.fromEntries([["en", "en-GB"], ["tr", "tr-TR"]].map(([lang, locale]) =>
      [lang, d.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })]));
    return { years, end, old: line(a.supportFrom) < "2027-12-11", from: text(from), until: text(end) };
  }

  /** The record of the reasons (Art. 13(8), Annex VII (4)) and the sentence for buyers (Art. 13(19)), in both languages. */
  function supportTexts(a) {
    const s = support(a);
    if (!s) return [];
    const or = (value, open) => line(value) || open;
    const short = s.years < 5;
    const product = line(a.supportProduct);
    return [
      { lang: "en", kind: "record", name: "support-period-record-en.txt", text: `HOW WE DETERMINED THE SUPPORT PERIOD
For the technical file: Regulation (EU) 2024/2847, Art. 13(8) and Annex VII (4)
[Fill in or remove everything in brackets and check the rest, then delete this line]

Manufacturer: ${or(a.company, "[name of the manufacturer]")}
Product: ${product || "[product, with the version or model this record is for]"}
Placed on the EU market (for a device: the last unit): ${s.from.en}
Expected use: ${s.years} ${s.years === 1 ? "year" : "years"}
End of the support period: ${s.until.en}

What the law says we must take into account
1. What users can reasonably expect: ${or(a.supportWhy, "[how long people use it, and how you know: for example your own sales, support requests or a survey]")}
2. Nature and intended purpose of the product: [what it is for, how long the hardware lasts, whether it stops working when a subscription ends]
3. EU law that determines the lifetime of such products: [name it, or write that you looked and found none]

What the law says we may also take into account
4. Support periods of similar products of other manufacturers: ${or(a.supportSimilar, "[product, period and where you found it; or remove this point]")}
5. Availability of the operating environment: ${or(a.supportSystem, "[operating system or platform, and how long it is supported; or remove this point]")}
6. Support periods of third-party components with core functions: ${or(a.supportParts, "[component and how long it is supported; or remove this point]")}
7. Guidance of the market surveillance authorities (ADCO) and the Commission: [what they say about this kind of product and when you looked; or remove this point]

How we weighed these points, in proportion: [which points decided it, and why]
${short ? `
Why less than five years: [why the nature of the product means that people use it for only ${s.years} ${s.years === 1 ? "year" : "years"}. Without such a reason the period must be at least five years]
` : ""}
Decided by: [name, function], on [date]
Look at it again: when a substantial modification may change how long people use the product.
` },
      { lang: "tr", kind: "record", name: "support-period-record-tr.txt", text: `DESTEK SÜRESİNİ NASIL BELİRLEDİK
Teknik dosya için: (AB) 2024/2847 sayılı Tüzük, Madde 13(8) ve Annex VII (4)
[Köşeli parantez içindeki her şeyi doldurun ya da silin, kalanını kontrol edin, sonra bu satırı silin]

Üretici: ${or(a.company, "[üreticinin adı]")}
Ürün: ${product || "[ürün, bu kaydın geçerli olduğu sürüm ya da modelle birlikte]"}
AB pazarına arz tarihi (cihazda son adet için): ${s.from.tr}
Beklenen kullanım: ${s.years} yıl
Destek süresinin sonu: ${s.until.tr}

Yasaya göre dikkate almamız gerekenler
1. Kullanıcıların makul beklentisi: ${or(a.supportWhy, "[insanlar ürünü ne kadar kullanıyor ve bunu nereden biliyorsunuz: örneğin kendi satışlarınız, destek talepleri ya da bir anket]")}
2. Ürünün yapısı ve kullanım amacı: [ne işe yarar, donanım ne kadar dayanır, abonelik bitince çalışmaz hale gelir mi]
3. Bu tür ürünlerin ömrünü belirleyen AB mevzuatı: [adını yazın ya da baktığınızı ve bulamadığınızı yazın]

Yasaya göre ayrıca dikkate alabileceklerimiz
4. Başka üreticilerin benzer ürünlerinin destek süreleri: ${or(a.supportSimilar, "[ürün, süre ve nerede bulduğunuz; yoksa bu maddeyi silin]")}
5. Çalışma ortamının ne kadar süre bulunacağı: ${or(a.supportSystem, "[işletim sistemi ya da platform ve ne zamana kadar desteklendiği; yoksa bu maddeyi silin]")}
6. Temel işlevleri sağlayan hazır bileşenlerin destek süreleri: ${or(a.supportParts, "[bileşen ve ne zamana kadar desteklendiği; yoksa bu maddeyi silin]")}
7. Piyasa gözetimi makamlarının (ADCO) ve Komisyon'un rehberleri: [bu tür ürün için ne diyorlar ve ne zaman baktınız; yoksa bu maddeyi silin]

Bu noktaları ölçülü biçimde nasıl değerlendirdik: [hangileri belirleyici oldu ve neden]
${short ? `
Neden beş yıldan kısa: [ürünün yapısı nedeniyle insanlar onu neden yalnızca ${s.years} yıl kullanıyor. Böyle bir neden yoksa süre en az beş yıl olmalıdır]
` : ""}
Karar veren: [ad, görev], tarih: [tarih]
Yeniden bakılacak zaman: önemli bir değişiklik, ürünün ne kadar kullanılacağını değiştirebilecekse.
` },
      { lang: "en", kind: "notice", name: "support-period-notice-en.txt", text: `${product || "[product, with version or model]"}: security updates until ${s.until.en}.\n` },
      { lang: "tr", kind: "notice", name: "support-period-notice-tr.txt", text: `${product || "[ürün, sürüm ya da modelle birlikte]"}: ${s.until.tr} tarihine kadar güvenlik güncellemesi verilir.\n` },
    ];
  }

  /**
   * The information for users with the nine points of Annex II, as Markdown, in English or Turkish.
   * The top names the points that are still open: those with a note in [brackets].
   */
  function userInformation(a, lang) {
    const t = (en, tr) => (lang === "tr" ? tr : en);
    const ways = [email(a.email), https(a.formUrl)].filter(Boolean).map((way) => `<${way}>`).join(t(" or ", " ya da "));
    const policyAt = https(a.policyUrl);
    const period = support(a);
    const points = [
      [t("Manufacturer", "Üretici"), `- ${t("Name", "Ad")}: ${md(a.company) || t("[name or trademark of the manufacturer]", "[üreticinin adı ya da markası]")}
- ${t("Postal address", "Posta adresi")}: ${t("[postal address]", "[posta adresi]")}
- ${t("Email or other digital contact", "E-posta ya da başka bir dijital iletişim yolu")}: ${t("[address for all questions]", "[her konu için adres]")}
- ${t("Website", "Web sitesi")}: ${https(a.site) ? `<${https(a.site)}>` : t("[address where users can contact you; remove this line if you have none]", "[size ulaşılabilen adres; yoksa bu satırı silin]")}`],
      [t("Report a security problem", "Güvenlik sorunu bildirme"), `- ${t("Contact", "İletişim")}: ${ways || t("[email address or report form]", "[e-posta adresi ya da bildirim formu]")}
- ${t("How we handle reports (disclosure policy)", "Bildirimleri nasıl ele alıyoruz (bildirim politikası)")}: ${policyAt ? `<${policyAt}>` : t("[address of your disclosure policy]", "[bildirim politikanızın adresi]")}`],
      [t("Product", "Ürün"), `- ${t("Name and type", "Ad ve tür")}: ${line(a.products) ? t(`[which of these: ${md(a.products)}]`, `[bunlardan hangisi: ${md(a.products)}]`) : t("[name and type]", "[ad ve tür]")}
- ${t("What identifies it", "Ayırt edici bilgi")}: ${t("[version, model, batch or serial number, and where to find it]", "[sürüm, model, parti ya da seri numarası ve nerede bulunduğu]")}`],
      [t("What the product is for", "Ürün ne için"), `- ${t("Intended use", "Kullanım amacı")}: ${t("[who uses it, for what and where]", "[kim, ne için ve nerede kullanır]")}
- ${t("Main functions", "Temel işlevler")}: ${t("[what it does]", "[ne yapar]")}
- ${t("Security environment that we provide", "Sağladığımız güvenlik ortamı")}: ${t("[what you do around the product to keep it secure, for example a server that you run and watch]", "[ürünü güvende tutmak için onun çevresinde ne yaptığınız, örneğin işletip izlediğiniz bir sunucu]")}
- ${t("Security properties", "Güvenlik özellikleri")}: ${t("[for example sign-in, encryption, signed updates]", "[örneğin oturum açma, şifreleme, imzalı güncellemeler]")}`],
      [t("Known risks", "Bilinen riskler"), t("[Every known or foreseeable circumstance that can lead to a significant security risk, in normal use or in a wrong use that you can expect. Say what can happen and what to do. An example of a useful sentence: \"If the settings page can be reached from the internet, attackers can try passwords. Keep it in your own network.\"]", "[Normal kullanımda ya da beklenebilecek yanlış kullanımda önemli bir güvenlik riskine yol açabilecek, bilinen ya da öngörülebilen her durum. Ne olabileceğini ve ne yapılacağını yazın. İşe yarar bir cümle örneği: \"Ayar sayfasına internetten ulaşılabiliyorsa saldırganlar parola deneyebilir. Sayfayı kendi ağınızın içinde tutun.\"]")],
      [t("EU declaration of conformity", "AB uygunluk beyanı"), t("[internet address of the declaration; remove this point if it is not online]", "[beyanın internet adresi; internette değilse bu maddeyi silin]")],
      [t("Security support", "Güvenlik desteği"), `- ${t("What we offer", "Ne sunuyoruz")}: ${t("[for example security updates and help by email]", "[örneğin güvenlik güncellemeleri ve e-postayla yardım]")}
- ${t("We handle vulnerabilities and provide security updates until", "Açıklarla ilgilendiğimiz ve güvenlik güncellemesi verdiğimiz son tarih")}: ${period ? `${period.until[lang]}${line(a.supportProduct) ? ` (${md(a.supportProduct)})` : ""}` : t("[end date, at least month and year]", "[bitiş tarihi, en azından ay ve yıl]")}`],
      [t("Instructions", "Talimatlar"), `${t("[Write each part here, or give the internet address of the detailed instructions]", "[Her bölümü buraya yazın ya da ayrıntılı talimatların internet adresini verin]")}

### (a) ${t("Secure setup and use", "Güvenli kurulum ve kullanım")}

${t("[what to do at the first start, and later for as long as the product is used, for example change the password and install updates]", "[ilk açılışta ve sonra ürün kullanıldığı sürece ne yapılmalı, örneğin parolayı değiştirmek ve güncellemeleri kurmak]")}

### (b) ${t("Changes to the product", "Üründe değişiklik")}

${t("[which changes can affect the security of the data, and how, for example add-ons or other settings]", "[hangi değişiklikler verilerin güvenliğini nasıl etkileyebilir, örneğin eklentiler ya da farklı ayarlar]")}

### (c) ${t("Install security updates", "Güvenlik güncellemelerini kurma")}

${t("[step by step]", "[adım adım]")}

### (d) ${t("Stop using the product", "Ürünü kullanmayı bırakma")}

${t("[how to take it out of use securely and remove the user's data for good]", "[ürün güvenli biçimde nasıl devreden çıkarılır, kullanıcının verileri kalıcı olarak nasıl silinir]")}

### (e) ${t("Turn off automatic updates", "Otomatik güncellemeleri kapatma")}

${t("[how to turn off the automatic installation of security updates; if there is none, say so]", "[güvenlik güncellemelerinin otomatik kurulması nasıl kapatılır; otomatik kurulum yoksa bunu yazın]")}

### (f) ${t("Build it into another product", "Başka bir ürünün içinde kullanma")}

${t("[only if the product is meant to be built into other products: what their maker needs to meet Annex I and to write the technical file (Annex VII); otherwise remove this part]", "[yalnızca ürün başka ürünlerin içine konmak için yapıldıysa: o ürünün üreticisinin Annex I'e uymak ve teknik dosyayı (Annex VII) yazmak için bilmesi gerekenler; değilse bu bölümü silin]")}`],
      [t("List of components (SBOM)", "Bileşen listesi (SBOM)"), t("[where users can get the list; remove this point if you decide not to give it to them]", "[kullanıcılar listeyi nereden alabilir; vermemeye karar verdiyseniz bu maddeyi silin]")],
    ];
    // an address can have brackets of its own
    const open = points.flatMap(([, text], i) => (/(^|[^\\])\[/.test(text.replace(/<[^<>\n]*>/g, "")) ? [i + 1] : [])).join(", ");
    return `**${t(`DRAFT, NOT READY FOR USERS. Still open: points ${open}. Fill in or remove everything in [brackets], check the rest, then delete this line.`, `TASLAK, HENÜZ KULLANICILARA VERİLMEZ. Eksik maddeler: ${open}. [Köşeli parantez] içindeki her şeyi doldurun ya da silin, kalanını kontrol edin, sonra bu satırı silin.`)}**

# ${t("Security information for users", "Kullanıcılar için güvenlik bilgileri")}

${points.map(([title, text], i) => `## ${i + 1}. ${title}\n\n${text}`).join("\n\n")}
`;
  }

  /** The version of the file with saved answers. Raise it when an answer changes its meaning, and say in `openAnswers` what happens to older files. */
  const SAVED = 1;

  /** The answers as the text of a file for the user's own disk. Only the fields of the form go in. */
  function saveAnswers(a, fields, now) {
    const kept = fields.filter((name) => typeof a[name] === "string" || typeof a[name] === "boolean").map((name) => [name, a[name]]);
    return `${JSON.stringify({ resilkit: SAVED, saved: localDate(now), answers: Object.fromEntries(kept) }, null, 2)}\n`;
  }

  /**
   * The answers of a saved file, or why it cannot be used: "broken", "foreign" (not a file of this page) or "newer".
   * `known` gives for each field "text", "flag" or the list of its values. Nothing else is taken from the file,
   * and what is left out is counted in `ignored`.
   */
  function openAnswers(text, known) {
    let file;
    try {
      file = JSON.parse(text);
    } catch {
      return { error: "broken" };
    }
    const object = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
    if (!object(file) || !Number.isInteger(file.resilkit) || file.resilkit < 1 || !object(file.answers)) return { error: "foreign" };
    if (file.resilkit > SAVED) return { error: "newer" };
    const answers = {};
    let ignored = 0;
    for (const [name, value] of Object.entries(file.answers)) {
      const allowed = Object.hasOwn(known, name) ? known[name] : null;
      const fits = allowed === "text" ? typeof value === "string" && value.length <= 5000
        : allowed === "flag" ? typeof value === "boolean" : Array.isArray(allowed) && allowed.includes(value);
      if (fits) answers[name] = value;
      else ignored++;
    }
    return { answers, ignored, saved: /^\d{4}-\d{2}-\d{2}$/.test(file.saved) ? file.saved : "" };
  }

  const R = (id, name, text, ask) => ({ id, ref: `Annex I Part I (2)(${id})`, name, text, ask });
  /**
   * The security requirements of Annex I, Part I, point (2), in plain words. The risk assessment says for each
   * whether it applies and how it is met (Art. 13(3)). `ask` is our own hint about what to write, not the law.
   */
  const REQUIREMENTS = [
    R("a", L("No known exploitable flaws at release", "Piyasaya çıkarken bilinen ve kullanılabilir açık yok"),
      L("The product goes on the market without a flaw that is known and can be exploited.", "Ürün, bilinen ve kullanılabilir bir açıkla piyasaya sunulmaz."),
      L("How do you check before a release? For example: the component list against known flaws, security reports that are still open, tests.", "Yayımlamadan önce nasıl kontrol ediyorsunuz? Örneğin: bileşen listesini bilinen açıklarla karşılaştırma, henüz kapanmamış güvenlik bildirimleri, testler.")),
    R("b", L("Secure default settings and a reset", "Güvenli varsayılan ayarlar ve sıfırlama"),
      L("It comes with secure default settings and can be reset to its original state. Other settings can be agreed only with a business, for a product made to order for it.", "Ürün güvenli varsayılan ayarlarla gelir ve ilk haline döndürülebilir. Farklı ayarlar yalnızca bir işletmeyle, ona özel yapılan ürün için kararlaştırılabilir."),
      L("For example: no default password that all units share, services that are not needed are off, a reset that also removes the settings.", "Örneğin: bütün adetlerde aynı olan bir varsayılan parola yok, gerekmeyen hizmetler kapalı, ayarları da silen bir sıfırlama.")),
    R("c", L("Security updates", "Güvenlik güncellemeleri"),
      L("Flaws can be fixed through security updates. Where it fits the product, these are automatic and on by default, installed within an appropriate time and easy to turn off; users are told about an available update and can postpone it for a while.", "Açıklar güvenlik güncellemeleriyle kapatılabilir. Ürüne uygunsa bu güncellemeler otomatiktir ve varsayılan olarak açıktır, uygun bir süre içinde kurulur ve kolayca kapatılabilir; kullanıcıya hazır güncelleme bildirilir ve kullanıcı onu bir süre erteleyebilir."),
      L("How does an update reach the product, and how does the product know that it comes from you?", "Güncelleme ürüne nasıl ulaşıyor ve ürün onun sizden geldiğini nasıl anlıyor?")),
    R("d", L("Protection against unauthorised access", "Yetkisiz erişime karşı koruma"),
      L("Appropriate controls, such as sign-in and the management of identities and access rights, protect it from unauthorised access, and possible unauthorised access is reported.", "Oturum açma, kimlik ve erişim yetkisi yönetimi gibi uygun denetimler ürünü yetkisiz erişime karşı korur; olası yetkisiz erişim bildirilir."),
      L("Who may do what? Think of users, administrators, your own support and other devices.", "Kim ne yapabilir? Kullanıcıları, yöneticileri, kendi destek ekibinizi ve başka cihazları düşünün.")),
    R("e", L("Confidentiality of data", "Verilerin gizliliği"),
      L("Data that is stored, sent or otherwise processed, personal or not, stays confidential, for example by encrypting the relevant data at rest and in transit with state-of-the-art mechanisms, and by other technical means.", "Saklanan, iletilen ya da başka biçimde işlenen veriler, kişisel olsun olmasın, gizli kalır; örneğin ilgili veriler saklanırken ve iletilirken güncel yöntemlerle şifrelenir ve başka teknik yollarla da korunur."),
      L("Which data is it, where is it stored and over which connections does it travel?", "Hangi veriler, nerede saklanıyor ve hangi bağlantılardan geçiyor?")),
    R("f", L("Integrity of data, commands, programs and settings", "Verilerin, komutların, programların ve ayarların bütünlüğü"),
      L("Data, commands, programs and configuration are protected against any change that the user has not authorised, and corruption is reported.", "Veriler, komutlar, programlar ve yapılandırma, kullanıcının izin vermediği her değişikliğe karşı korunur; bozulma bildirilir."),
      L("For example: signed programs and updates, checks of everything that comes in from outside.", "Örneğin: imzalı programlar ve güncellemeler, dışarıdan gelen her şeyin kontrol edilmesi.")),
    R("g", L("Only the data that is needed", "Yalnızca gereken veri"),
      L("The product processes only data, personal or not, that is adequate, relevant and limited to what its intended purpose needs.", "Ürün, kişisel olsun olmasın, yalnızca kullanım amacı için yeterli, ilgili ve gerekli olanla sınırlı veriyi işler."),
      L("Which data does it collect, and what is each kind needed for?", "Hangi verileri topluyor ve her biri ne için gerekli?")),
    R("h", L("Essential functions stay available", "Temel işlevler kullanılabilir kalır"),
      L("Essential and basic functions stay available, also after an incident. This includes resilience against denial-of-service attacks and measures that limit them.", "Asli ve temel işlevler bir olaydan sonra da kullanılabilir kalır. Hizmet engelleme saldırılarına karşı dayanıklılık ve bu saldırıların etkisini azaltan önlemler de buna dahildir."),
      L("What has to keep working when the network is gone or the product is under attack?", "Ağ kesildiğinde ya da ürün saldırı altındayken neyin çalışmaya devam etmesi gerekiyor?")),
    R("i", L("No harm to other devices and networks", "Başka cihaz ve ağlara zarar vermez"),
      L("The product itself, and devices connected to it, harm the availability of the services of other devices or networks as little as possible.", "Ürünün kendisi ve ona bağlı cihazlar, başka cihazların ya da ağların sunduğu hizmetlerin kullanılabilirliğine olabildiğince az zarar verir."),
      L("Could it flood a network or be used against others, for example after a fault or when someone takes it over?", "Örneğin bir arızadan sonra ya da biri ele geçirdiğinde, bir ağı boğabilir ya da başkalarına karşı kullanılabilir mi?")),
    R("j", L("A small attack surface", "Dar saldırı yüzeyi"),
      L("It is designed, developed and produced so that attackers find as little as possible to work on, external interfaces included.", "Ürün, saldırganın kullanabileceği alan (dış arayüzler dahil) olabildiğince dar olacak biçimde tasarlanır, geliştirilir ve üretilir."),
      L("For example: open ports, debug interfaces, and services or accounts that nobody needs.", "Örneğin: açık portlar, hata ayıklama arayüzleri, kimsenin ihtiyaç duymadığı hizmetler ya da hesaplar.")),
    R("k", L("An incident does little damage", "Bir olayın etkisi sınırlı kalır"),
      L("It is designed, developed and produced so that an incident has less impact, with appropriate mechanisms and techniques that make a flaw harder to exploit.", "Ürün, bir açığın kullanılmasını zorlaştıran uygun mekanizma ve tekniklerle, bir olayın etkisini azaltacak biçimde tasarlanır, geliştirilir ve üretilir."),
      L("For example: parts that run with few rights, a sandbox, memory protection.", "Örneğin: az yetkiyle çalışan parçalar, korumalı alan (sandbox), bellek koruması.")),
    R("l", L("Records of what matters for security", "Güvenlikle ilgili kayıtlar"),
      L("It gives security-related information by recording and monitoring relevant internal activity, such as access to data, services or functions and changes to them. The user can turn this off.", "Ürün, verilere, hizmetlere ya da işlevlere erişim ve bunlardaki değişiklikler gibi ilgili iç etkinlikleri kaydedip izleyerek güvenlikle ilgili bilgi sağlar. Kullanıcı bunu kapatabilir."),
      L("What is recorded, where is it kept, and who can read it?", "Ne kaydediliyor, nerede tutuluyor ve kim okuyabiliyor?")),
    R("m", L("Users can remove all data and settings", "Kullanıcı bütün veri ve ayarları silebilir"),
      L("Users can remove all data and settings for good, securely and easily. Where such data can be moved to other products or systems, this is done securely.", "Kullanıcılar bütün veri ve ayarları güvenli ve kolay biçimde kalıcı olarak silebilir. Bu veriler başka ürün ya da sistemlere aktarılabiliyorsa aktarım güvenli biçimde yapılır."),
      L("For example: a factory reset, deleting the account, a secure export.", "Örneğin: fabrika ayarlarına döndürme, hesabı silme, güvenli dışa aktarma.")),
  ];

  /** The eight points of Annex I, Part II, in plain words. They apply to every product; the assessment says how (Art. 13(3)). */
  const HANDLING = [
    L("The components and flaws of the product are identified and documented, with a component list (SBOM) in a commonly used and machine-readable format that covers at least the top-level dependencies", "Ürünün bileşenleri ve açıkları belirlenir ve belgelenir; en az doğrudan bağımlılıkları kapsayan bir bileşen listesi (SBOM), yaygın kullanılan ve makinece okunan bir biçimde tutulur"),
    L("Flaws are dealt with and fixed without delay, in relation to the risk, also with security updates; where technically feasible, these come apart from updates with new functions", "Açıklar, riskle orantılı olarak gecikmeden ele alınır ve giderilir; bunun için güvenlik güncellemesi de verilir ve teknik olarak mümkünse bu güncellemeler yeni işlev getirenlerden ayrı yayımlanır"),
    L("The security of the product is tested and reviewed effectively and regularly", "Ürünün güvenliği etkili ve düzenli biçimde test edilir ve gözden geçirilir"),
    L("Once a security update is out, information about the fixed flaw is published: what it was, which product is affected, the impact, the severity and what users should do. Only in a duly justified case does this wait until users have had the chance to install the fix", "Güvenlik güncellemesi çıkınca kapatılan açıkla ilgili bilgi yayımlanır: açığın ne olduğu, hangi ürünü etkilediği, etkisi, ciddiyeti ve kullanıcının ne yapması gerektiği. Yayın yalnızca haklı gerekçesi olan durumlarda, kullanıcılar düzeltmeyi kurma fırsatı bulana kadar bekleyebilir"),
    L("A policy on coordinated vulnerability disclosure is in place and is followed", "Eşgüdümlü açık bildirimi için bir politika vardır ve uygulanır"),
    L("It is easy to share information about possible flaws in the product and in its third-party components; there is a contact address for reports", "Üründeki ve içindeki hazır bileşenlerdeki olası açıklarla ilgili bilgi kolayca paylaşılabilir; bildirimler için bir iletişim adresi vardır"),
    L("Updates are distributed securely, so that flaws are fixed or mitigated in time; security updates automatically, where that applies", "Güncellemeler güvenli bir yoldan dağıtılır; böylece açıklar zamanında kapatılır ya da etkisi azaltılır. Uygun olduğunda güvenlik güncellemeleri otomatik dağıtılır"),
    L("Security updates go out without delay and free of charge, with a message that tells users what they need to know and do. Only for a product made to order for a business can something else be agreed about the price", "Güvenlik güncellemeleri gecikmeden ve ücretsiz dağıtılır; yanında kullanıcıya bilmesi ve yapması gerekenleri anlatan bir mesaj bulunur. Ücret konusunda yalnızca bir işletmeye özel yapılan üründe farklı anlaşılabilir"),
  ].map((text, i) => ({ id: String(i + 1), ref: `Annex I Part II (${i + 1})`, text }));

  /**
   * Where each requirement stands: "open" without an answer, "how" or "why" when the answer lacks its text,
   * "applies" or "not" when both are there. Nothing is ever shown as met: only the manufacturer can know that.
   */
  const requirements = (a) => REQUIREMENTS.map((r) => {
    const answer = a[`req-${r.id}`];
    const note = line(a[`req-${r.id}-note`]);
    return { ...r, note, status: answer === "yes" ? (note ? "applies" : "how") : answer === "no" ? (note ? "not" : "why") : "open" };
  });

  /**
   * A draft of the cybersecurity risk assessment in Markdown (Art. 13(2)-(4), Annex VII (3)), with every part that Art. 13(3) names.
   * What is not answered stays in it and is marked, and the top counts those points. It also works when nothing is filled in.
   */
  function riskAssessment(a, lang) {
    const t = (en, tr) => (lang === "tr" ? tr : en);
    let open = 0;
    const missing = (text) => { open++; return `**${t("OPEN", "CEVAPSIZ")}:** ${text}`; };
    const or = (value, text) => md(value) || missing(text);
    const years = /^[1-9]\d?$/.test(line(a.riskYears)) ? line(a.riskYears) : /^[1-9]\d?$/.test(line(a.supportYears)) ? line(a.supportYears) : "";
    const risks = String(a.risks ?? "").split(/\r?\n/).map(md).filter(Boolean);
    const product = `## 1. ${t("The product and its use", "Ürün ve kullanımı")}

- ${t("Intended purpose", "Kullanım amacı")}: ${or(a.riskPurpose, t("who uses the product, and for what", "ürünü kim, ne için kullanır"))}
- ${t("Reasonably foreseeable use", "Makul olarak öngörülebilir kullanım")}: ${or(a.riskUse, t("how people will probably use it in practice, also in ways that you did not intend", "insanların ürünü pratikte, sizin amaçlamadığınız biçimler dahil, büyük olasılıkla nasıl kullanacağı"))}
- ${t("Conditions of use, such as the environment it runs in", "Kullanım koşulları, örneğin çalıştığı ortam")}: ${or(a.riskWhere, t("for example at home, in an office network or on the open internet, and who can reach it there", "örneğin evde, ofis ağında ya da açık internette ve orada ürüne kimlerin ulaşabildiği"))}
- ${t("What has to be protected", "Korunması gerekenler")}: ${or(a.riskAssets, t("the data and functions that matter, for example passwords, personal data, the control of a device", "önemli veriler ve işlevler, örneğin parolalar, kişisel veriler, bir cihazın kontrolü"))}
- ${t("Expected time in use", "Beklenen kullanım süresi")}: ${years ? t(`${years} ${years === "1" ? "year" : "years"}`, `${years} yıl`) : missing(t("how many years people are expected to use it", "insanların ürünü kaç yıl kullanmasının beklendiği"))}`;
    const list = `## 2. ${t("The risks", "Riskler")}

${t("What could go wrong, how, and what it would mean for users and others, also for their health and safety.", "Ne ters gidebilir, nasıl olur ve bunun kullanıcılar ile başkaları için, sağlıkları ve güvenlikleri dahil, sonucu ne olur.")}

${risks.length ? risks.map((risk, i) => `- R${i + 1}: ${risk}`).join("\n") : missing(t("no risk is written down yet", "henüz hiçbir risk yazılmadı"))}

${t("According to the Commission's guidance (points 158 and 161, not binding), your own risk tolerance and the cost do not decide whether a risk has been dealt with, and a risk cannot be passed on to the users to make up for the design.", "Komisyon rehberine göre (158. ve 161. maddeler, bağlayıcı değil) bir riskin ele alınıp alınmadığını kendi risk toleransınız ya da maliyet belirlemez; tasarımdaki bir eksik de risk kullanıcıya devredilerek kapatılamaz.")}`;
    const points = requirements(a).map((r) => `### (${r.id}) ${r.name[lang]}

${r.text[lang]}

- ${t("Applies to this product", "Bu ürün için geçerli mi")}: ${r.status === "open" ? missing(t("not answered", "cevaplanmadı")) : ["applies", "how"].includes(r.status) ? t("yes", "evet") : t("no", "hayır")}${
  r.status === "open" ? "" : ["applies", "how"].includes(r.status)
    ? `\n- ${t("How it is met, and which risks it answers", "Nasıl karşılanıyor ve hangi riskleri karşılıyor")}: ${r.note ? md(r.note) : missing(t("say how", "nasıl karşılandığını yazın"))}`
    : `\n- ${t("Why not", "Neden geçerli değil")}: ${r.note ? md(r.note) : missing(t("a requirement that does not apply needs a clear justification (Art. 13(4))", "geçerli olmayan bir gereklilik için açık bir gerekçe yazılmalıdır (Madde 13(4))"))}`}`);
    const level = `## 4. ${t("An appropriate level of cybersecurity (Annex I Part I (1))", "Uygun düzeyde siber güvenlik (Annex I Part I (1))")}

${t("Risks of part 2 that no point of part 3 answers, and what is done about each of them", "2. bölümdeki risklerden 3. bölümdeki hiçbir maddenin karşılamadıkları ve her biri için ne yapıldığı")}: ${or(a.riskOther, t("name them, or write that there are none", "bunları yazın ya da böyle bir risk olmadığını belirtin"))}`;
    const known = { 5: https(a.policyUrl) && `<${https(a.policyUrl)}>`, 6: [email(a.email), https(a.formUrl)].filter(Boolean).map((way) => `<${way}>`).join(t(" or ", " ya da ")) };
    const handling = `## 5. ${t("How flaws are handled (Annex I Part II)", "Açıklar nasıl ele alınıyor (Annex I Part II)")}

${t("These eight points apply to every product, for the whole support period.", "Bu sekiz madde her ürün için ve destek süresi boyunca geçerlidir.")}

${HANDLING.map((h) => `${h.id}. ${h.text[lang]}.\n   ${t("How we do it", "Nasıl yapıyoruz")}: ${[md(a[`handle-${h.id}`]), known[h.id]].filter(Boolean).join(" ") || missing(t("say how", "nasıl yaptığınızı yazın"))}`).join("\n")}`;
    const body = [product, list, `## 3. ${t("The security requirements (Annex I Part I (2))", "Güvenlik gereklilikleri (Annex I Part I (2))")}

${t("For each of the 13 points: does it apply to this product? If it does, how is it met? If it does not, why not?", "13 maddenin her biri için: bu ürün için geçerli mi? Geçerliyse nasıl karşılanıyor? Değilse neden?")}`, ...points, level, handling,
      `## 6. ${t("Keeping this assessment up to date", "Bu değerlendirmeyi güncel tutma")}

${t("It is updated as appropriate during the support period (Art. 13(3)), for example when you learn of a flaw, when someone gives you relevant information (Art. 13(7)), or when the product or its use changes. It is part of the technical documentation (Art. 13(4), Annex VII (3)).", "Değerlendirme destek süresi boyunca gerektiğinde güncellenir (Madde 13(3)); örneğin bir açık öğrendiğinizde, biri size ilgili bir bilgi verdiğinde (Madde 13(7)) ya da ürün veya kullanımı değiştiğinde. Teknik dosyanın parçasıdır (Madde 13(4), Annex VII (3)).")}

- ${t("Last review", "Son gözden geçirme")}: ${t("[date, name]", "[tarih, ad]")}
- ${t("Next review", "Sonraki gözden geçirme")}: ${t("[date]", "[tarih]")}`].join("\n\n");
    return `**${t(`DRAFT. Writing it does not show that the product complies with the Cyber Resilience Act. ${open ? `Still open: ${open} ${open === 1 ? "point" : "points"}, each marked OPEN.` : "No point is marked OPEN any more; read every answer again."} A guide, not legal advice.`, `TASLAK. Bunu yazmış olmak ürünün Siber Dayanıklılık Yasası'na uyduğunu göstermez. ${open ? `Eksik: ${open} nokta; her biri CEVAPSIZ diye işaretli.` : "CEVAPSIZ diye işaretli nokta kalmadı; her cevabı yeniden okuyun."} Rehberdir, hukuki danışmanlık değildir.`)}**

# ${t("Cybersecurity risk assessment", "Siber güvenlik risk değerlendirmesi")}

- ${t("Manufacturer", "Üretici")}: ${md(a.company) || t("[name of the manufacturer]", "[üreticinin adı]")}
- ${t("Product, with the version or model", "Ürün, sürüm ya da modelle birlikte")}: ${md(a.riskProduct) || md(a.supportProduct) || t("[one product, or products that differ in nothing that matters for security]", "[tek bir ürün ya da güvenlik açısından farkı olmayan ürünler]")}

${body}

${t("Based on Regulation (EU) 2024/2847, Art. 13(2)-(4) and Annex I.", "Kaynak: (AB) 2024/2847 sayılı Tüzük, Madde 13(2)-(4) ve Annex I.")}
`;
  }

  /** How many points of the draft are still open. `md` escapes the asterisks of typed text, so an answer cannot add to the count or hide a point. */
  const riskOpen = (a) => riskAssessment(a, "en").split("**OPEN:**").length - 1;

  /**
   * An outline of the technical documentation in Markdown, with the eight points of Annex VII in their order (Art. 31).
   * Under each: what belongs there in plain words, who usually knows it (our own hint, not the law), and what the answers already give.
   * It is an outline: nothing in it says that a part is done.
   */
  function technicalFile(a, lang) {
    const t = (en, tr) => (lang === "tr" ? tr : en);
    const who = (en, tr) => `*${t("Who usually knows", "Genelde kim bilir")}: ${t(en, tr)}*`;
    const here = (en, tr) => t(`The page gives a draft: "${en}".`, `Sayfa bir taslak verir: "${tr}".`);
    const period = support(a);
    const ways = [email(a.email), https(a.formUrl)].filter(Boolean).map((way) => `<${way}>`).join(t(" or ", " ya da "));
    const file = https(a.site) && new URL("/.well-known/security.txt", https(a.site)).href;
    const parts = [
      [t("General description", "Genel tanım"), `- (a) ${t("Intended purpose", "Kullanım amacı")}: ${md(a.riskPurpose) || t("[who uses the product, and for what]", "[ürünü kim, ne için kullanır]")}
- (b) ${t("The versions of the software that matter for the security requirements", "Güvenlik gereklilikleri açısından önemli yazılım sürümleri")}: ${t("[list them]", "[listeleyin]")}
- (c) ${a.kind === "device" ? t("Photographs or illustrations of the device: the outside, the marking and the layout inside", "Cihazın fotoğrafları ya da çizimleri: dış görünüş, işaretleme ve iç yerleşim") : t("Only for a hardware product: photographs or illustrations of the outside, the marking and the layout inside", "Yalnızca donanım ürünü için: dış görünüşün, işaretlemenin ve iç yerleşimin fotoğrafları ya da çizimleri")}: ${a.kind === "device" ? t("[add them]", "[ekleyin]") : t("[add them, or say that the product is not hardware]", "[ekleyin ya da ürünün donanım olmadığını yazın]")}
- (d) ${t("The information and instructions for users (Annex II)", "Kullanıcı bilgileri ve talimatları (Annex II)")}: ${t("[add them]", "[ekleyin]")} ${here("Later: information for users", "Daha sonra: kullanıcı bilgileri")}

${who("the person responsible for the product", "üründen sorumlu kişi")}`],
      [t("Design, development, production and the handling of flaws", "Tasarım, geliştirme, üretim ve açıkların ele alınması"), `- (a) ${t("How the product is designed and developed. Where it applies, drawings and schemes, and a description of the architecture: how the software components build on each other and work together", "Ürünün nasıl tasarlandığı ve geliştirildiği. Uygun olduğu yerde çizimler ve şemalar ile mimarinin tanımı: yazılım bileşenlerinin birbirine nasıl dayandığı ve birlikte nasıl çalıştığı")}: ${t("[describe]", "[anlatın]")}
- (b) ${t("How flaws are handled", "Açıkların nasıl ele alındığı")}:
  - ${t("The component list (SBOM)", "Bileşen listesi (SBOM)")}: ${t("[where it is kept and how it is made]", "[nerede tutulduğu ve nasıl üretildiği]")}
  - ${t("The policy on coordinated vulnerability disclosure", "Eşgüdümlü açık bildirimi politikası")}: ${https(a.policyUrl) ? `<${https(a.policyUrl)}>` : t("[the policy or its address]", "[politika ya da adresi]")}
  - ${t("Evidence that there is a contact address for reports", "Bildirimler için bir iletişim adresi bulunduğunun kanıtı")}: ${ways || t("[the address]", "[adres]")}${file ? t(`, and <${file}> once the file is there`, `; dosya oraya konduğunda <${file}> de`) : ""}
  - ${t("The technical solutions for distributing updates securely", "Güncellemelerin güvenli dağıtımı için seçilen teknik çözümler")}: ${t("[describe, for example signed updates over an encrypted connection]", "[anlatın; örneğin şifreli bağlantı üzerinden imzalı güncellemeler]")}
- (c) ${t("The production and monitoring processes, and how they are validated", "Üretim ve izleme süreçleri ile bunların nasıl doğrulandığı")}: ${t("[describe, for software for example the build and release process]", "[anlatın; yazılımda örneğin derleme ve yayımlama süreci]")}

${who("the lead developer, and whoever answers security reports and publishes releases", "baş geliştirici ile güvenlik bildirimlerini cevaplayan ve sürümleri yayımlayan kişi")}`],
      [t("The cybersecurity risk assessment", "Siber güvenlik risk değerlendirmesi"), `${t("The assessment of the risks against which the product is designed, developed, produced, delivered and maintained (Art. 13(2)-(4)), with how the requirements of Annex I Part I apply", "Ürünün tasarlanırken, geliştirilirken, üretilirken, teslim edilirken ve bakımı yapılırken karşısında durduğu risklerin değerlendirmesi (Madde 13(2)-(4)); Annex I Part I gerekliliklerinin nasıl geçerli olduğu da içinde")}: ${t("[add it]", "[ekleyin]")} ${here("Risk assessment (optional)", "Risk değerlendirmesi (isteğe bağlı)")}

${who("the lead developer together with the person responsible for the product", "baş geliştirici ve üründen sorumlu kişi birlikte")}`],
      [t("The support period", "Destek süresi"), `${t("What you took into account when you set the support period (Art. 13(8))", "Destek süresini belirlerken dikkate aldıklarınız (Madde 13(8))")}: ${period ? t(`the end of support is ${period.until.en}, for an expected use of ${period.years} ${period.years === 1 ? "year" : "years"}. Add the record of the reasons.`, `destek ${period.until.tr} tarihinde biter; beklenen kullanım süresi ${period.years} yıl. Gerekçe kaydını ekleyin.`) : t("[add the record of the reasons]", "[gerekçe kaydını ekleyin]")} ${here("Support period (optional)", "Destek süresi (isteğe bağlı)")}

${who("the person responsible for the product", "üründen sorumlu kişi")}`],
      [t("Standards and other specifications", "Standartlar ve diğer şartnameler"), `- ${t("The harmonised standards whose references are in the Official Journal, the common specifications (Art. 27) and the European cybersecurity certification schemes that you applied, in full or in part. For one applied in part, say which parts", "Tamamen ya da kısmen uyguladığınız, künyesi AB Resmî Gazetesi'nde yayımlanmış uyumlaştırılmış standartlar, ortak şartnameler (Madde 27) ve Avrupa siber güvenlik belgelendirme şemaları. Kısmen uygulananda hangi bölümlerin uygulandığını yazın")}: ${t("[list them, or write \"none\"]", "[listeleyin ya da \"yok\" yazın]")}
- ${t("Where you applied none of these: the solutions that meet the requirements of Annex I Parts I and II, with a list of the other technical specifications you used", "Bunlardan hiçbirini uygulamadığınız yerde: Annex I Part I ve II gerekliliklerini karşılayan çözümler ve kullandığınız diğer teknik şartnamelerin listesi")}: ${t("[describe]", "[anlatın]")}

${who("the lead developer", "baş geliştirici")}`],
      [t("Test reports", "Test raporları"), `${t("The reports of the tests that check the product and the handling of flaws against the requirements of Annex I Parts I and II that apply", "Ürünün ve açıkların ele alınmasının, geçerli olan Annex I Part I ve II gerekliliklerine uygunluğunu denetleyen testlerin raporları")}: ${t("[add them]", "[ekleyin]")}

${who("whoever tests the product", "ürünü test eden kişi")}`],
      [t("The EU declaration of conformity", "AB uygunluk beyanı"), `${t("A copy of the declaration", "Beyanın bir kopyası")}: ${t("[add it once it is signed]", "[imzalandığında ekleyin]")} ${here("Later: EU declaration of conformity", "Daha sonra: AB uygunluk beyanı")}

${who("the person who signs for the company", "şirket adına imzalayan kişi")}`],
      [t("The component list, on request", "İstendiğinde bileşen listesi"), `${t("Where it applies, the component list (SBOM): a market surveillance authority can ask for it with a reasoned request, when it needs it to check the requirements of Annex I. Keep it ready", "Uygun olduğu yerde bileşen listesi (SBOM): piyasa gözetim otoritesi, Annex I gerekliliklerini denetlemek için ihtiyaç duyduğunda gerekçeli bir taleple isteyebilir. Hazır tutun")}: ${t("[where it is kept]", "[nerede tutulduğu]")}

${who("the lead developer", "baş geliştirici")}`],
    ];
    return `**${t("OUTLINE, NOT A TECHNICAL FILE. It shows what Annex VII asks for; the content is yours to write. Fill in or remove everything in [brackets]. A guide, not legal advice.", "İSKELET, TEKNİK DOSYA DEĞİL. Annex VII'nin ne istediğini gösterir; içeriği siz yazarsınız. [Köşeli parantez] içindeki her şeyi doldurun ya da silin. Rehberdir, hukuki danışmanlık değildir.")}**

# ${t("Technical documentation", "Teknik dosya")}

- ${t("Manufacturer", "Üretici")}: ${md(a.company) || t("[name of the manufacturer]", "[üreticinin adı]")}
- ${t("Product, with the version or model", "Ürün, sürüm ya da modelle birlikte")}: ${md(a.riskProduct) || md(a.supportProduct) || t("[one product]", "[tek bir ürün]")}
- ${t("Last update of this file", "Bu dosyanın son güncellenmesi")}: ${t("[date, name]", "[tarih, ad]")}

${t("The file must be ready before the product is placed on the market, and it is kept up to date, where appropriate, at least during the support period (Art. 31(2)). It contains at least the following, as far as it applies to the product (Annex VII).", "Dosya, ürün piyasaya arz edilmeden önce hazır olmalı ve en az destek süresi boyunca, gerektiğinde güncel tutulmalıdır (Madde 31(2)). Ürün için geçerli olduğu ölçüde en az aşağıdakileri içerir (Annex VII).")}

${parts.map(([title, text], i) => `## ${i + 1}. ${title} (Annex VII (${i + 1}))\n\n${text}`).join("\n\n")}

## ${t("Good to know", "Bilmekte fayda var")}

- ${t("Keep the file and the declaration for the market surveillance authorities for at least 10 years after the product was placed on the market, or for the support period if that is longer (Art. 13(13)).", "Dosyayı ve beyanı, ürün piyasaya arz edildikten sonra en az 10 yıl ya da daha uzunsa destek süresi boyunca piyasa gözetim otoriteleri için saklayın (Madde 13(13)).")}
- ${t("Language: when a notified body takes part in the assessment, an official language of its country or a language it accepts (Art. 31(4)). An authority that asks for documents gets them in a language it can easily understand (Art. 13(22)).", "Dil: değerlendirmede onaylanmış bir kuruluş yer alıyorsa, onun ülkesinin resmî dillerinden biri ya da kabul ettiği bir dil (Madde 31(4)). Belge isteyen otoriteye belgeler kolayca anlayabileceği bir dilde verilir (Madde 13(22)).")}
- ${t("Micro and small enterprises may use a simplified form instead, which the Commission is to specify (Art. 33(5)). On 27 December 2026 it was not published. Once it is, a company that chooses the simplified way must use that form.", "Mikro ve küçük işletmeler bunun yerine, Komisyon'un belirleyeceği basitleştirilmiş bir form kullanabilir (Madde 33(5)). 27 Aralık 2026'da henüz yayımlanmamıştı. Yayımlandığında, basitleştirilmiş yolu seçen şirket o formu kullanmak zorundadır.")}

${t("Based on Regulation (EU) 2024/2847, Art. 13(12), (13) and (22), Art. 31, Art. 33(5) and Annex VII.", "Kaynak: (AB) 2024/2847 sayılı Tüzük, Madde 13(12), (13) ve (22), Madde 31, Madde 33(5) ve Annex VII.")}
`;
  }

  globalThis.resilkit = { assessment, AREAS, scope, checklist, problems, securityTxt, calendar, policy, reports, userNotices, advisories, plan, declarations, support, supportTexts, userInformation, saveAnswers, openAnswers, riskAssessment, riskOpen, technicalFile, requirements, REQUIREMENTS, HANDLING, DUTIES, LATER, DEADLINES, LAW, SOURCES, GLOSSARY };
})();
