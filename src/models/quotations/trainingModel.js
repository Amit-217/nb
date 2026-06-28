import mongoose from "mongoose";

const trainingQuotationSchema = new mongoose.Schema(
  {
    quotationNo: {
      type: String,
      required: true,
      unique: true
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true
    },

    date: {
      type: Date,
      default: Date.now
    },

    enquiryReference: {
      type: String,
      enum: ["By Mail", "By Call"]
    },

    contactPersons: [
      {
        name: String,
        mobile: String
      }
    ],

    // 🔥 SERVICES (training specific)
    services: [
      {
        srNo: Number,

        description: String, // PT / MT / UT / etc

        level: {
          type: String,
          enum: ["I", "II", "III", "NA", "CUSTOM"]
        },

        sacCode: String,

        quantity: Number,

        unit: String,

        price: Number,

        amount: Number
      }
    ],

    // 🔥 TRAINING CORE PART
    trainingDetails: {
      minCandidates: Number,

      trainingMode: String, // as per written practice

      includes: {
        studyMaterial: { type: Boolean, default: true },
        examFee: { type: Boolean, default: true },
        certificateFee: { type: Boolean, default: true }
      }
    },

    gstPercentage: {
      type: Number,
      default: 18
    },

    subtotal: Number,
    gstAmount: Number,
    totalAmount: Number,

    termsAndConditions: {
      paymentTerms: String,
      trainingNote: String
    },

    preparedBy: {
      name: String,
      designation: String
    },

    status: {
      type: String,
      enum: ["Draft", "Final"],
      default: "Draft"
    },

    isActive: {
      type: Boolean,
      default: true
    },

    isDeleted: {
      type: Boolean,
      default: false
    }
  }, { timestamps: true }
);

trainingQuotationSchema.index({ isDeleted: 1, customerId: 1, status: 1 });

export default mongoose.model(
  "TrainingQuotation",
  trainingQuotationSchema
);
