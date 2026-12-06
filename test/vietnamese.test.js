const assert = require("node:assert/strict");
const test = require("node:test");
const { convertPali, convertPaliToVietnamese, SCRIPTS, VIETNAMESE_PROFILES, VIETNAMESE_ENGINE_VERSION } = require("../index");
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
  assert.deepEqual(Object.keys(VIETNAMESE_PROFILES), ["vi-study", "vi-chant"]);
  assert.equal(VIETNAMESE_ENGINE_VERSION, "0.3.0");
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
