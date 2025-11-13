const mongoose = require ("mongoose");

const productSchema = new mongoose.Schema({
    titile:{type:String,required:[true,"product title is equired"]},
    product_code:{type:String,required:[true,"product code is required"]},
    actualprice:{type:Number,required:["price is required"]},
    discount:{type:Number,default:0},
    offerprice:{type:Number},
    description:{type:String ,required:[true,"description is required"]},
    images:{type:[String ],required:[true,"atleast one image is required"]},
    manufacturerName:{type:String,required:[true,"manufacturer name is required"]},
    manufacturersBrand:{type:String,required:[true,"manufacturer Brand is required"]},
    manufacturerAddress:{type:String,required:[true,"manufacturer address is required"]},
    colors:[{
        color:{type:String,required:true},
        sizes:[{
            size:{type:String,required:true},
            stock:{type:Number,required:true}
        }]
    }],
    totalstock:{type:Number,default:0},
    orderCount:{type:Number,default:0},
    isLatestProduct: { type: Boolean, default: false },
  isOfferProduct: { type: Boolean, default: false },
  isFeaturedProduct: { type: Boolean, default: false },
  freeDelivery: { type: Boolean, default: false },
  features: {
    gender: { type: String, enum: ['Men', 'Women', 'Unisex'], default: null },
    fit: { type: String, default: null },
    sleevesType: { type: String, default: null },
    Length: { type: String, default: null },
    occasion: { type: String, default: null },
    innerLining: { type: String, default: null },
    material: { type: String, default: null },
    neck: { type: String, default: null }
  },
}, { timestamps: true });

//search 
       

 module.exports = mongoose.model("product",productSchema);