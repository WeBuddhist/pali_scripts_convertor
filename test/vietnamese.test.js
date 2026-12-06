const assert = require("node:assert/strict");
const test = require("node:test");
const { convertPali, convertPaliToPronunciation, convertPaliToVietnamese, LOSSY_SCRIPTS, isLossyScript, SCRIPTS, VIETNAMESE_PROFILES, VIETNAMESE_ENGINE_VERSION } = require("../index");
const reference = require("../vietnamese/tests/fixtures/reference-cases.json");

const chant = (text, options = {}) => convertPaliToVietnamese(text, { profile: "vi-chant", ...options });

test("the bundled engine matches every reference case of its source repository", () => {
  for (const item of reference.cases) {
    for (const [profile, expected] of Object.entries(item.expected)) {
      const result = convertPaliToVietnamese(item.input, { profile, ...(item.options || {}) });
      assert.equal(result.phoneticText, expected, `${item.id} (${profile})`);
    }
  }
});

test("Roman input is read exactly as given", () => {
  const result = chant("Buddhaṃ saraṇaṃ gacchāmi.");
  assert.equal(result.phoneticText, "Bút-thăng xá-rá-năng gắt-cha-mí.");
  assert.equal(result.romanText, "Buddhaṃ saraṇaṃ gacchāmi.");
  assert.equal(result.inputText, "Buddhaṃ saraṇaṃ gacchāmi.");
  assert.equal(convertPaliToVietnamese("buddho").profile, "vi-study");
});

test("other scripts are detected, romanised and then read", () => {
  const result = chant("बुद्धं सरणं गच्छामि");
  assert.equal(result.romanText, "Buddhaṃ saraṇaṃ gacchāmi");
  assert.equal(result.phoneticText, "Bút-thăng xá-rá-năng gắt-cha-mí");
  assert.equal(result.inputText, "बुद्धं सरणं गच्छामि");
  assert.equal(chant("බුද්ධො", { fromScript: SCRIPTS.SI }).phoneticText, "Bút-thô");
});

test("fourteen scripts give the same reading as the Roman text", () => {
  const roman = "Namo tassa bhagavato arahato sammāsambuddhassa. Pañcindriyāni gantvā jivhā tasmā añño.";
  const expected = chant(roman).phoneticText.toLowerCase();
  const verified = ["SI", "HI", "THAI", "LAOS", "MY", "KM", "BENG", "GURM", "GUJA", "TELU", "KANN", "MALA", "BRAH", "CYRL"];
  for (const name of verified) {
    const other = convertPali(roman, SCRIPTS[name], SCRIPTS.RO);
    assert.equal(chant(other, { fromScript: SCRIPTS[name] }).phoneticText.toLowerCase(), expected, name);
    assert.equal(chant(other).phoneticText.toLowerCase(), expected, `${name} auto-detected`);
  }
});

test("text the script converter cannot romanise is rejected, not guessed", () => {
  // Known limitation of the Tibetan round trip: subjoined letters survive in the Roman text.
  const tibetan = convertPali("buddho", SCRIPTS.TIBT, SCRIPTS.RO);
  const result = chant(tibetan, { fromScript: SCRIPTS.TIBT });
  if (result.romanText.toLowerCase() !== "buddho") {
    assert.equal(result.conversionStatus, "rejected");
    assert.equal(result.phoneticText, null);
  }
});

test("engine options pass through and bad arguments are refused", () => {
  assert.equal(chant("katvā dvāraṃ", { labialV: "glide" }).phoneticText, "cắt-voa đoa-răng");
  assert.equal(chant("n’atthi").phoneticText, "nắt-thí");
  assert.throws(() => convertPaliToVietnamese(123), /text must be a string/);
  assert.throws(() => convertPaliToVietnamese("buddho", { fromScript: "xx" }), /Unsupported source script/);
  assert.throws(() => convertPaliToVietnamese("buddho", { profile: "nope" }));
  assert.deepEqual(Object.keys(VIETNAMESE_PROFILES), ["vi-study", "vi-chant", "fr", "pt"]);
  assert.equal(VIETNAMESE_ENGINE_VERSION, "0.4.0");
});

test("older edition styles of Roman text are read", () => {
  const verse = "papahīnassa n' atthi jāgarato bhayaṃ[^f1], sārañ ca sārato ñatvā nâdhigacchati.";
  const result = chant(verse);
  assert.equal(result.conversionStatus, "complete");
  assert.equal(result.phoneticText, "pá-pá-hi-nắt-xá nắt-thí cha-gá-rá-tô phá-giăng[^f1], xa-ranh chá xa-rá-tô nhắt-va na-thí-gắt-chá-tí.");
  assert.equal(chant("Brahmā eva-m-esa").phoneticText, "Brăm-ha ê-vá-mê-xá");
});

test("Roman text with a stray danda is not sent through the script converter", () => {
  const result = chant("Nisinno sirisampanno, Sobhito munipuṅgavo. ॥6॥");
  assert.equal(result.romanText, "Nisinno sirisampanno, Sobhito munipuṅgavo. ॥6॥");
  assert.equal(result.phoneticText, "Ní-xin-nô xí-rí-xăm-păn-nô, Xô-phí-tô mú-ní-pung-gá-vô. ॥6॥");
});

test("SCRIPTS.VI is a lossy, one-way target of convertPali", () => {
  assert.equal(SCRIPTS.VI, "vi");
  assert.deepEqual([...LOSSY_SCRIPTS], ["vi", "fr", "pt"]);
  assert.equal(isLossyScript(SCRIPTS.VI), true);
  assert.equal(isLossyScript(SCRIPTS.HI), false);
  assert.equal(convertPali("Buddhaṃ saraṇaṃ gacchāmi", SCRIPTS.VI), "Bút-thăng xá-rá-năng gắt-cha-mí");
  assert.equal(convertPali("Buddhaṃ saraṇaṃ gacchāmi", SCRIPTS.VI, SCRIPTS.RO), "Bút-thăng xá-rá-năng gắt-cha-mí");
  assert.equal(convertPali("बुद्धं सरणं गच्छामि", SCRIPTS.VI, SCRIPTS.HI), "Bút-thăng xá-rá-năng gắt-cha-mí");
  assert.equal(convertPali("बुद्धं सरणं गच्छामि", SCRIPTS.VI), "Bút-thăng xá-rá-năng gắt-cha-mí");
  // It always returns a string: a word it cannot read is kept as written.
  assert.equal(convertPali("Chapter 1: buddho", SCRIPTS.VI), "Chắp-têr 1: bút-thô");
  assert.equal(convertPali("buddho xyz", SCRIPTS.VI), "bút-thô xyz");
  assert.equal(convertPali("", SCRIPTS.VI), "");
  assert.throws(() => convertPali("bút-thô", SCRIPTS.RO, SCRIPTS.VI), /lossy, one-way target/);
  assert.throws(() => convertPali("buddho", SCRIPTS.VI, "xx"), /Unsupported source script/);
  assert.throws(() => convertPali(123, SCRIPTS.VI), /text must be a string/);
  // Every lossless script still converts to and from Roman.
  for (const code of Object.values(SCRIPTS)) {
    if (!isLossyScript(code)) assert.equal(typeof convertPali("buddho", code, SCRIPTS.RO), "string");
  }
});

test("French and Portuguese are lossy targets of convertPali", () => {
  const refuge = "Buddhaṃ saraṇaṃ gacchāmi";
  assert.equal(convertPali(refuge, SCRIPTS.FR), "Boud-dʰang sa-ra-nang gat-tchʰâ-mi");
  assert.equal(convertPali(refuge, SCRIPTS.PT), "Bud-dʰam sa-ra-nam gat-tchʰaa-mi");
  assert.equal(convertPali("बुद्धं सरणं गच्छामि", SCRIPTS.FR, SCRIPTS.HI), "Boud-dʰang sa-ra-nang gat-tchʰâ-mi");
  assert.equal(convertPali("बुद्धं सरणं गच्छामि", SCRIPTS.PT), "Bud-dʰam sa-ra-nam gat-tchʰaa-mi");
  assert.equal(convertPali("Namo tassa bhagavato arahato sammāsambuddhassa.", SCRIPTS.FR),
    "Na-mô tas-sa bʰa-ga-va-tô a-ra-ha-tô sam-mâ-sam-boud-dʰas-sa.");
  assert.equal(convertPali("Namo tassa bhagavato arahato sammāsambuddhassa.", SCRIPTS.PT),
    "Na-mô tas-sa bʰa-ga-va-tô a-ra-ha-tô sam-maa-sam-bud-dʰas-sa.");
  for (const code of [SCRIPTS.FR, SCRIPTS.PT]) {
    assert.equal(isLossyScript(code), true);
    assert.throws(() => convertPali("buddho", SCRIPTS.RO, code), /lossy, one-way target/);
    assert.equal(convertPali("buddho xyz", code).endsWith(" xyz"), true);
  }
});

test("convertPaliToPronunciation gives the full result for any profile", () => {
  const fr = convertPaliToPronunciation("Pañca sīlāni, ñāṇaṃ", { profile: "fr" });
  assert.equal(fr.phoneticText, "Pan-tcha sî-lâ-ni, gnâ-nang");
  assert.equal(fr.conversionStatus, "complete");
  assert.equal(fr.needsReview, false);
  const pt = convertPaliToPronunciation("Pañca sīlāni, ñāṇaṃ", { profile: "pt", labialV: "glide" });
  assert.equal(pt.phoneticText, "Pan-tcha sii-laa-ni, nhaa-nam");
  assert.equal(convertPaliToPronunciation("vandāmi", { profile: "fr", labialV: "glide" }).phoneticText, "wan-dâ-mi");
  assert.equal(convertPaliToPronunciation("buddhaṃ", { profile: "pt", niggahita: "ng" }).phoneticText, "bud-dʰang");
  assert.deepEqual(fr.alignment.filter((u) => u.kind === "syllable").map((u) => u.sourceText), ["Pañ", "ca", "sī", "lā", "ni", "ñā", "ṇaṃ"]);
});
