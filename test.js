const assert = require("node:assert/strict");
const { convertPali, SCRIPTS } = require("pali_script_convertor");

function runTests() {
  // Roman -> Sinhala
  assert.equal(convertPali("buddho", SCRIPTS.SI, SCRIPTS.RO), "බුද්ධො");

  // Sinhala -> Roman
  assert.equal(convertPali("බුද්ධො", SCRIPTS.RO, SCRIPTS.SI), "Buddho");

  // Auto detect source script
  assert.equal(convertPali("what is the meaning", SCRIPTS.HI), "wहत् इस् थे मेअनिन्ग्");

  // Basic validation
  assert.throws(() => convertPali(123, SCRIPTS.RO), /text must be a string/);
  assert.throws(() => convertPali("buddho", "xx", SCRIPTS.RO), /Unsupported target script/);
  console.log(SCRIPTS)
  console.log("All tests passed.");
}

runTests();
