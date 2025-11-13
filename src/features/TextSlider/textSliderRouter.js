const express = require('express');
const router = express.Router();
const textSliderController = require ('./textsliderController');
const jwtVerify = require ('../../Middleware/jwtMiddleware');

// Create new carousel
router.get("/",textSliderController.getTextSliders)
router.post("/create",textSliderController.createTextSlider);


// Update carousel
router
.route('/:id')
.patch( 
  // jwtVerify(['admin']),
  textSliderController.updateTextSlider
)
.delete(
    //  jwtVerify(['admin']),
      textSliderController.deleteTextSlider);


module.exports = router;
