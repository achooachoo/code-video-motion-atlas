'use strict';
const { save, end, rect, shadow, img } = require('./ink');
function brand(logo) {
  save();
  shadow('#00000036', 6, 0, 1);
  rect(1085, 23, 167, 39, '#fbfaf5f5', 6);
  end();
  img(logo, 1096, 31.7, 145, 21.55);
}
module.exports = { brand };
