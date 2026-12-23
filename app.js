(() => {
  "use strict";
  const { scope, checklist, problems, securityTxt, policy, reports, DUTIES, LATER, DEADLINES, LAW, SOURCES, GLOSSARY } = globalThis.resilkit;

  const T = {
    en: {
      other: "Türkçe", title: "Is your company ready for the EU Cyber Resilience Act?",
      intro: "Answer a few questions. You get a to-do list, a draft disclosure policy and a security.txt file.",
      privacy: "Everything stays in this tab. Nothing is sent or stored, and the answers are gone when you close the page.",
      step1: "1. Your product", step2: "2. What you already have", step3: "3. For the policy and security.txt",
      step3hint: "Only needed for the two files. Leave it empty to see just the to-do list.",
      yes: "Yes", no: "No", unsure: "Not sure", show: "Show the result", scopeTitle: "Does the law apply to you?",
      in: "Probably yes", out: "Probably no", unclear: "It depends",
      now: "Required now (since 11 September 2026)", 2027: "Required from 11 December 2027", good: "Recommended",
      state: { yes: "You have this", no: "To do", unsure: "Find out" },
      placed: {
        software: [
          "Already on sale? A version of your software that was first offered in the EU before 11 December 2027 only has the reporting duty, also when people download it later. Updates do not change this as long as they are not a substantial modification (Art. 69). A version for another operating system counts as its own product.",
          "An update can be substantial when it changes what the product is for, or when it brings a risk that your risk assessment did not cover: a new way in, a new kind of attack, an attack that becomes easier, or more damage when one succeeds. An update that only closes a flaw is generally not substantial. A new \"remember me\" login that stores access tokens can be. After a substantial modification from 11 December 2027 on, the other duties apply to the changed parts, or to the whole product if the change harms its security as a whole.",
        ],
        device: [
          "Already on sale? For devices each unit counts, not the model. Units first supplied in the EU before 11 December 2027 only have the reporting duty, unless they are substantially modified on or after that date (Art. 69). Units supplied from that date have all duties, also when the model is older. An older design can stay as it is if your risk assessment shows that it is secure enough; the technical file, the declaration of conformity and the CE mark are still needed.",
        ],
      },
      placedSource: "The reporting duty continues after support ends. The explanation above follows the Commission's guidance, which is not binding. In case of doubt, ask a lawyer.", guidance: "Commission guidance C/2026/6013",
      later: "If something changes later (from 11 December 2027)",
      card: "Reporting card", cardIntro: "For a vulnerability that attackers are using, or a severe incident that affects or could affect the security of your product (for example malicious code in an update). The clock starts when you become aware of it.",
      srp: "Report here: ENISA Single Reporting Platform", where: "The report goes to one national team (CSIRT), in the country of your main establishment in the EU. If you have none, choose the country of your authorised representative, otherwise of your importer, then of your distributor, then the one with most users (Art. 14(7)).",
      small: "Micro and small enterprises are not fined for missing the 24-hour deadline (Art. 64(10)), but the duty to report stays. They can still be fined for the later reports or other breaches. Medium-sized companies have no such exception.",
      aware: "When are you \"aware\"? Not automatically with the first message from a customer or researcher. It is the moment when a first check makes you reasonably certain that attackers have used the flaw in your product, or that a severe incident has happened. Start this check immediately and do not delay it. Sometimes it is clear from the start; then the 24 hours are already running.",
      noReport: "No report is needed for a flaw that nobody has exploited as far as you know, or for a flaw in a third-party component that cannot be or has not been exploited in your product, even if attackers use it elsewhere. The same goes for exploitation you already knew about before 11 September 2026. But if you only knew the flaw then and learn later that attackers use it, you must report it. This is about flaws only: a severe incident, such as malicious code in your update, can need a report even if no flaw was exploited (Art. 14(5)). Where no report is needed, you can still report voluntarily to a national CSIRT or to ENISA (Art. 15), but ENISA's platform did not take such reports yet on 17 November 2026:", voluntaryLink: "questions about the platform, number 27",
      stillFix: "Do not ignore such flaws. For products supplied from 11 December 2027 you must fix them during the support period, and if the flaw is in a component, tell whoever makes or maintains it (Art. 13(6), Annex I Part II (2)). You do not have to tell them if you can confirm that they already know, or if nobody maintains it any more.",
      awareSource: "The explanations of when the clock starts and what needs no report follow the Commission's guidance, which is not binding:", awareLink: "C/2026/6013, points 213-218, 223 and 225",
      drafts: "Drafts for your reports", draftsHint: "Copy a draft, fill in the parts in [brackets] and paste them into the fields of the ENISA platform. The drafts are in English, like the platform, and use the names of its fields. A * marks what the form requires at that step. The law also asks for the points marked \"where available\" or \"where applicable\", although the form may leave them optional. Nothing is sent from here. Do not wait for missing details: send what you know in time and add to it later. For each case the platform takes the early warning first, then the 72-hour notification, then the final report.",
      draftsSource: "Fields as published by ENISA on 21 December 2026; the form can change:", draftsLink: "glossary of the platform",
      draftKind: { vulnerability: "Exploited vulnerability", incident: "Severe incident" }, draftStage: { "24h": "early warning, 24 hours", "72h": "notification, 72 hours", final: "final report" },
      when: "When", what: "What", files: "Your files", fix: "Fill in or correct these fields to get the policy and security.txt: ",
      policy: "Disclosure policy (draft)", policyHint: "In English, because reports come from everywhere. Read every line and have a lawyer check it before you publish it, above all section 6 (legal notice). The number of days are your own targets, not legal limits.",
      txtHint: "Upload it to /.well-known/security.txt. It expires in 11 months; put the renewal in your calendar.",
      print: "Print or save as PDF", copy: "Copy", copied: "Copied", download: "Download", law: "Law text",
      footer: "This is a guide, not legal advice. Based on Regulation (EU) 2024/2847, the Commission's guidance C/2026/6013, RFC 9116 and ENISA's draft advisory of October 2026. Last checked on 23 December 2026.",
    },
    tr: {
      other: "English", title: "Şirketiniz AB Siber Dayanıklılık Yasası'na hazır mı?",
      intro: "Birkaç soruyu cevaplayın. Yapılacaklar listesi, bildirim politikası taslağı ve security.txt dosyası alın.",
      privacy: "Her şey bu sekmede kalır. Hiçbir şey gönderilmez ya da saklanmaz; sayfayı kapatınca cevaplar silinir.",
      step1: "1. Ürününüz", step2: "2. Şu an neler hazır?", step3: "3. Politika ve security.txt için bilgiler",
      step3hint: "Yalnızca iki dosya için gerekli. Sadece yapılacaklar listesini görmek için boş bırakın.",
      yes: "Evet", no: "Hayır", unsure: "Emin değilim", show: "Sonucu göster", scopeTitle: "Yasa sizi kapsıyor mu?",
      in: "Büyük olasılıkla evet", out: "Büyük olasılıkla hayır", unclear: "Duruma bağlı",
      now: "Şimdi zorunlu (11 Eylül 2026'dan beri)", 2027: "11 Aralık 2027'den itibaren zorunlu", good: "Önerilir",
      state: { yes: "Hazır", no: "Yapılacak", unsure: "Öğrenin" },
      placed: {
        software: [
          "Ürününüz zaten satışta mı? Yazılımınızın AB'de ilk kez 11 Aralık 2027'den önce sunulan sürümü için, sonradan indirilse bile yalnızca bildirim yükümlülüğü geçerlidir. Güncellemeler, önemli değişiklik sayılmadıkça bunu değiştirmez (Madde 69). Başka bir işletim sistemi için çıkan sürüm ayrı bir ürün sayılır.",
          "Bir güncelleme, ürünün kullanım amacını değiştiriyorsa ya da risk değerlendirmenizde olmayan bir risk getiriyorsa önemli değişiklik sayılabilir: yeni bir giriş yolu, yeni bir saldırı türü, kolaylaşan bir saldırı ya da başarılı bir saldırıda daha büyük zarar. Yalnızca bir açığı kapatan güncelleme genelde böyle sayılmaz. Erişim anahtarlarını cihazda saklayan yeni bir \"beni hatırla\" girişi ise sayılabilir. 11 Aralık 2027'den itibaren yapılan önemli bir değişiklikten sonra diğer yükümlülükler değişen kısımlar için, değişiklik ürünün genel güvenliğini bozuyorsa ürünün tamamı için geçerli olur.",
        ],
        device: [
          "Ürününüz zaten satışta mı? Cihazlarda model değil, her bir ürün ayrı sayılır. AB'de 11 Aralık 2027'den önce piyasaya arz edilen (ilk kez sunulan) cihazlar için, bu tarihten itibaren önemli ölçüde değiştirilmedikçe yalnızca bildirim yükümlülüğü geçerlidir (Madde 69). 11 Aralık 2027'den itibaren arz edilenler için, model eski olsa bile bütün yükümlülükler geçerlidir. Risk değerlendirmeniz yeterince güvenli olduğunu gösteriyorsa eski tasarım aynen kalabilir; teknik dosya, uygunluk beyanı ve CE işareti yine gerekir.",
        ],
      },
      placedSource: "Bildirim yükümlülüğü destek bittikten sonra da sürer. Yukarıdaki açıklama Komisyon'un bağlayıcı olmayan rehberine dayanır. Emin olamadığınız durumda bir hukukçuya sorun.", guidance: "Komisyon rehberi C/2026/6013",
      later: "Sonradan bir şey değişirse (11 Aralık 2027'den itibaren)",
      card: "Bildirim kartı", cardIntro: "Saldırganların kullandığı bir açık ya da ürününüzün güvenliğini etkileyen veya etkileyebilecek ciddi bir olay (örneğin güncellemeye zararlı kod karışması) için. Süre, öğrendiğiniz anda başlar.",
      srp: "Bildirim yeri: ENISA Tek Bildirim Platformu", where: "Bildirim tek bir ulusal ekibe (CSIRT) gider: AB'deki ana merkezinizin bulunduğu ülkeninkine. AB'de merkeziniz yoksa sırasıyla yetkili temsilcinizin, ithalatçınızın, dağıtıcınızın, o da yoksa en çok kullanıcınızın bulunduğu ülkeyi seçin (Madde 14(7)).",
      small: "Mikro ve küçük işletmelere 24 saatlik süreyi kaçırdıkları için ceza kesilmez (Madde 64(10)), ama bildirme yükümlülüğü sürer. Sonraki bildirimler ve diğer ihlaller için ceza kesilebilir. Orta ölçekli şirketler için bu istisna yoktur.",
      aware: "Ne zaman \"öğrenmiş\" sayılırsınız? Müşteriden ya da araştırmacıdan gelen ilk mesajla kendiliğinden değil. İlk kontrolden sonra, saldırganların ürününüzdeki açığı kullandığından ya da ciddi bir olay yaşandığından makul ölçüde emin olduğunuz anda. Bu kontrole hemen başlayın, geciktirmeyin. Bazen durum baştan bellidir; o zaman 24 saat çoktan işlemeye başlamıştır.",
      noReport: "Bildiğiniz kadarıyla kimsenin kullanmadığı bir açık için bildirim gerekmez. Hazır bir bileşendeki açık, saldırganlar onu başka yerde kullansa bile, ürününüzde kötüye kullanılamıyorsa ya da kullanılmadıysa yine gerekmez. Kullanıldığını 11 Eylül 2026'dan önce zaten bildiğiniz açıklar için de gerekmez. O tarihte yalnızca açığı biliyor, kullanıldığını sonradan öğreniyorsanız bildirim gerekir. Bu yalnızca açıklar içindir: güncellemenize zararlı kod karışması gibi ciddi bir olay, hiçbir açık kullanılmamış olsa da bildirim gerektirebilir (Madde 14(5)). Bildirimin gerekmediği durumlarda isterseniz ulusal bir CSIRT'e ya da ENISA'ya gönüllü olarak bildirebilirsiniz (Madde 15), ancak ENISA'nın platformu 17 Kasım 2026'da bu tür bildirimleri henüz almıyordu:", voluntaryLink: "platform hakkında sorular, 27. soru",
      stillFix: "Bu açıkları görmezden gelmeyin. 11 Aralık 2027'den itibaren piyasaya arz edilen ürünlerde bunları destek süresi boyunca kapatmanız zorunludur. Sorun hazır bir bileşenden geliyorsa onu üreten ya da bakımını yapan kişiye de bildirmeniz gerekir (Madde 13(6), Annex I Part II (2)). Açığı zaten bildiklerini doğrulayabiliyorsanız ya da bileşenin bakımını artık kimse yapmıyorsa bu gerekmez.",
      awareSource: "Sürenin ne zaman başladığı ve neyin bildirilmediği, Komisyon'un bağlayıcı olmayan rehberine göre açıklanmıştır:", awareLink: "C/2026/6013, 213-218, 223 ve 225. noktalar",
      drafts: "Bildirim taslakları", draftsHint: "Bir taslağı kopyalayın, [köşeli parantez] içindeki yerleri doldurun ve ENISA platformundaki alanlara yapıştırın. Taslaklar, platform gibi İngilizcedir ve oradaki alan adlarını kullanır. * işareti, formun o adımda zorunlu tuttuğu alanları gösterir. Yasa, \"where available\" (bilgi varsa) ve \"where applicable\" (geçerliyse) yazan noktaları da ister; form bunları isteğe bağlı bırakmış olabilir. Buradan hiçbir şey gönderilmez. Eksik ayrıntıları beklemeyin: bildiklerinizi süresinde gönderin, sonra tamamlayın. Platform her olay için önce ilk uyarıyı, sonra 72 saatlik bildirimi, en son da son raporu alır.",
      draftsSource: "Alanlar ENISA'nın 21 Aralık 2026'da yayımladığı hâliyledir; form değişebilir:", draftsLink: "platformun alan sözlüğü",
      draftKind: { vulnerability: "Kullanılan açık", incident: "Ciddi olay" }, draftStage: { "24h": "ilk uyarı, 24 saat", "72h": "bildirim, 72 saat", final: "son rapor" },
      when: "Ne zaman", what: "Ne", files: "Dosyalarınız", fix: "Politika ve security.txt için şu alanları doldurun ya da düzeltin: ",
      policy: "Bildirim politikası (taslak)", policyHint: "Bildirimler her ülkeden gelebileceği için İngilizce. Yayımlamadan önce her satırı okuyun ve özellikle 6. bölümü (legal notice) bir hukukçuya kontrol ettirin. Gün sayıları sizin hedefinizdir, yasal süre değildir.",
      txtHint: "/.well-known/security.txt adresine yükleyin. 11 ay sonra süresi dolar; yenilemeyi takviminize yazın.",
      print: "Yazdır ya da PDF olarak kaydet", copy: "Kopyala", copied: "Kopyalandı", download: "İndir", law: "Yasa metni",
      footer: "Bu bir rehberdir, hukuki danışmanlık değildir. Kaynak: (AB) 2024/2847 sayılı Tüzük, Komisyon'un C/2026/6013 sayılı rehberi, RFC 9116 ve ENISA'nın Ekim 2026 taslak rehberi. Son kontrol: 23 Aralık 2026.",
    },
  };

  const YNU = ["yes", "no", "unsure"];
  const STEP1 = [
    { id: "eu", q: { en: "Do you offer the product in the EU, paid or free?", tr: "Ürünü AB'de ücretli ya da ücretsiz sunuyor musunuz?" }, options: YNU },
    { id: "kind", q: { en: "What is it?", tr: "Ürün ne?" }, options: [
      ["software", { en: "Software or app that users install", tr: "Kullanıcının kurduğu yazılım ya da uygulama" }],
      ["device", { en: "Device with software in it", tr: "İçinde yazılım olan cihaz" }],
      ["saas", { en: "Only used in the browser", tr: "Yalnızca tarayıcıdan kullanılıyor" }],
      ["oss", { en: "Open source, not commercial", tr: "Açık kaynak, ticari değil" }]] },
    { id: "role", q: { en: "Whose name is on it?", tr: "Üzerinde kimin adı var?" }, options: [
      ["own", { en: "Ours", tr: "Bizim" }], ["reseller", { en: "Another company's; we resell it", tr: "Başka bir şirketin; biz satıyoruz" }]] },
    { id: "sector", q: { en: "Is it a medical, vehicle, aviation, marine or defence product?", tr: "Tıbbi cihaz, araç, havacılık, denizcilik ya da savunma ürünü mü?" }, options: ["yes", "no"] },
  ];
  const FIELDS = [
    { id: "company", label: { en: "Company name", tr: "Şirket adı" } },
    { id: "products", label: { en: "Products and versions the policy covers", tr: "Politikanın kapsadığı ürünler ve sürümler" }, hint: "Acme Desktop 3.x, Acme Mobile" },
    { id: "email", label: { en: "Email address for security reports", tr: "Güvenlik bildirimleri için e-posta" }, hint: "security@example.com", type: "email" },
    { id: "site", label: { en: "Website, starting with https://", tr: "Web sitesi, https:// ile" }, hint: "https://example.com", type: "url" },
    { id: "policyUrl", label: { en: "Address where the policy will be (optional)", tr: "Politikanın yayımlanacağı adres (isteğe bağlı)" }, hint: "https://example.com/security", type: "url" },
    { id: "ackDays", label: { en: "Confirm a report within (days)", tr: "Bildirimi aldığınızı kaç günde yazarsınız?" }, value: "5", days: true },
    { id: "triageDays", label: { en: "First assessment within (days)", tr: "İlk değerlendirme kaç günde?" }, value: "14", days: true },
    { id: "updateDays", label: { en: "Status update every (days)", tr: "Kaç günde bir durum yazarsınız?" }, value: "30", days: true },
    { id: "fixDays", label: { en: "Target for a fix (days)", tr: "Düzeltme hedefi kaç gün?" }, value: "90", days: true },
  ];

  const $ = (id) => document.getElementById(id);
  let lang = (navigator.language || "").toLowerCase().startsWith("tr") ? "tr" : "en";
  let shown = false;

  // everything typed by the user is added as text, never as HTML
  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }
  const link = (href, text) => el("a", { href, target: "_blank", rel: "noopener noreferrer" }, text);

  function answers() {
    const a = Object.fromEntries(new FormData($("form")));
    a.turkish = a.turkish === "on";
    return a;
  }

  function choice(id, question, options) {
    const t = T[lang];
    const row = el("div", { className: "options" });
    for (const option of options) {
      const [value, text] = Array.isArray(option) ? [option[0], option[1][lang]] : [option, t[option]];
      row.append(el("label", {}, el("input", { type: "radio", name: id, value }), text));
    }
    return el("fieldset", {}, el("legend", {}, question[lang]), row);
  }

  function field(f) {
    const input = el("input", { id: f.id, name: f.id, type: f.type || "text", value: f.value || "", placeholder: f.hint || "", autocomplete: "off" });
    if (f.days) input.inputMode = "numeric";
    return el("div", { className: "field" }, el("label", { htmlFor: f.id }, f.label[lang]), input);
  }

  function drawForm() {
    const t = T[lang];
    const old = $("form").childElementCount ? answers() : null;
    document.documentElement.lang = lang;
    for (const id of ["title", "intro", "privacy", "footer"]) $(id).textContent = t[id];
    $("footer").append(" ", ...SOURCES.flatMap((s, i) => [i ? " · " : "", link(s.url, s.name[lang])]));
    $("lang").textContent = t.other;
    $("lang").lang = lang === "tr" ? "en" : "tr";
    $("form").replaceChildren(
      el("h2", {}, t.step1), ...STEP1.map((q) => choice(q.id, q.q, q.options)),
      el("h2", {}, t.step2), ...DUTIES.map((d) => choice(d.id, d.question, YNU)),
      el("h2", {}, t.step3), el("p", { className: "hint" }, t.step3hint),
      ...FIELDS.filter((f) => !f.days).map(field),
      el("div", { className: "days" }, ...FIELDS.filter((f) => f.days).map(field)),
      el("div", { className: "options" }, el("label", {}, el("input", { type: "checkbox", name: "turkish" }),
        { en: "We can also read reports in Turkish", tr: "Türkçe bildirimleri de okuyabiliriz" }[lang])),
      el("p", {}), el("button", { type: "submit" }, t.show));
    if (old) {
      for (const input of $("form").elements) {
        if (input.type === "radio") input.checked = old[input.name] === input.value;
        else if (input.type === "checkbox") input.checked = old[input.name];
        else if (input.name) input.value = old[input.name] ?? "";
      }
    }
  }

  function textBlock(name, text) {
    const t = T[lang];
    const copy = el("button", { type: "button", className: "plain" }, t.copy);
    const pre = el("pre", { tabIndex: 0 }, text);
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = t.copied;
      } catch {
        getSelection().selectAllChildren(pre); // no clipboard access: select it, so Ctrl+C works
      }
    });
    const save = el("button", { type: "button" }, t.download);
    save.addEventListener("click", () => {
      const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
      el("a", { href: url, download: name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    return [el("div", { className: "actions" }, save, copy), pre];
  }
  const fileBlock = (name, title, hint, text) => [el("h3", {}, title), el("p", { className: "hint" }, hint), ...textBlock(name, text)];

  function drawResults() {
    const t = T[lang];
    const a = answers();
    const s = scope(a);
    const out = [el("h2", {}, t.scopeTitle), el("div", { className: "verdict" }, el("strong", {}, t[s.result]), s.reason[lang], " ", el("small", {}, s.ref))];
    if (s.duties) {
      const print = el("button", { type: "button", className: "plain" }, t.print);
      print.addEventListener("click", () => window.print());
      out.push(el("div", { className: "actions print" }, print));
      const list = checklist(a);
      for (const when of ["now", "2027", "good"]) {
        const items = list.filter((d) => d.when === when).sort((x, y) => (x.status === "yes") - (y.status === "yes"));
        out.push(el("h2", {}, t[when]), el("ul", { className: "duties" }, ...items.map((d) => el("li", { className: d.status },
          el("span", { className: "state" }, t.state[d.status]), el("h3", { style: "margin:0" }, d.title[lang]), el("p", {}, d.how[lang]), el("small", {}, d.ref)))));
        if (when === "2027") {
          const kinds = t.placed[a.kind] ? [a.kind] : ["software", "device"];
          out.push(...kinds.flatMap((kind) => t.placed[kind]).map((text) => el("p", { className: "note placed" }, text)),
            el("p", { className: "note" }, t.placedSource, " ", link("https://eur-lex.europa.eu/eli/C/2026/6013/oj", t.guidance)));
        }
      }
      out.push(el("h2", {}, t.later), ...LATER.map((d) => el("p", { className: "later" }, d.text[lang], " ", el("small", {}, d.ref))));
      const rows = DEADLINES.map((d) => el("tr", {}, el("td", {}, d.time[lang]), el("td", {}, d.what[lang], " ", el("small", {}, d.ref))));
      out.push(el("h2", {}, t.card), el("p", {}, t.cardIntro), el("p", {}, t.aware),
        el("table", {}, el("thead", {}, el("tr", {}, el("th", { scope: "col" }, t.when), el("th", { scope: "col" }, t.what))), el("tbody", {}, ...rows)),
        el("p", {}, link("https://www.enisa.europa.eu/topics/product-security/single-reporting-platform-srp", t.srp), " · ", link(LAW, t.law)),
        el("p", {}, t.where), el("p", {}, t.noReport, " ", link("https://www.enisa.europa.eu/topics/product-security/vulnerability-services/eu-incident-response-and-cyber-crisis-management/single-reporting-platform-srp/frequently-asked-questions", t.voluntaryLink)), el("p", {}, t.stillFix),
        el("p", { className: "note" }, t.awareSource, " ", link("https://eur-lex.europa.eu/eli/C/2026/6013/oj", t.awareLink)),
        el("p", { className: "note" }, t.small),
        el("h3", {}, t.drafts), el("p", {}, t.draftsHint),
        ...reports(a).map((r) => el("details", {}, el("summary", {}, `${t.draftKind[r.kind]}: ${t.draftStage[r.stage]}`), ...textBlock(r.name, r.text))),
        el("p", { className: "note" }, t.draftsSource, " ", link(GLOSSARY, t.draftsLink)));
    }
    const wrong = problems(a);
    // step 3 is optional: nothing is marked as wrong before one of its fields is filled in
    const started = FIELDS.some((f) => !f.days && a[f.id].trim());
    for (const f of FIELDS) {
      const bad = started && wrong.includes(f.id);
      $(f.id).setAttribute("aria-invalid", String(bad));
      if (bad) $(f.id).setAttribute("aria-describedby", "fix");
      else $(f.id).removeAttribute("aria-describedby");
      $(f.id).parentElement.classList.toggle("wrong", bad);
    }
    out.push(el("h2", {}, t.files));
    if (wrong.length) {
      out.push(el("p", { className: started ? "error" : "hint", id: "fix" }, t.fix + FIELDS.filter((f) => wrong.includes(f.id)).map((f) => f.label[lang]).join("; ")));
    } else {
      const now = new Date();
      out.push(...fileBlock("disclosure-policy.md", t.policy, t.policyHint, policy(a, now)), ...fileBlock("security.txt", "security.txt", t.txtHint, securityTxt(a, now)));
    }
    $("results").replaceChildren(...out);
    $("results").hidden = false;
    shown = true;
  }

  $("form").addEventListener("submit", (event) => {
    event.preventDefault();
    drawResults();
    $("results").focus({ preventScroll: true });
    $("results").scrollIntoView();
  });
  // a closed draft would be missing on paper
  let closed = [];
  addEventListener("beforeprint", () => {
    closed = [...document.querySelectorAll("#results details:not([open])")];
    for (const d of closed) d.open = true;
  });
  addEventListener("afterprint", () => {
    for (const d of closed) d.open = false;
  });
  // a result that no longer matches the answers must not be read, copied or downloaded
  $("form").addEventListener("input", () => {
    $("results").hidden = true;
    shown = false;
  });
  $("lang").addEventListener("click", () => {
    lang = lang === "tr" ? "en" : "tr";
    drawForm();
    if (shown) drawResults();
  });
  drawForm();
})();
