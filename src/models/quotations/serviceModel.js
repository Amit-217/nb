import mongoose from "mongoose";

const quotationSchema = new mongoose.Schema(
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
      required: true,
      default: Date.now
    },

    enquiryReference: {
      type: String,
      enum: ["By Mail", "By Call"],
      default: "By Call"
    },

    contactPersons: [
      {
        name: String,
        mobile: String
      }
    ],

    services: [
      {
        srNo: Number,

        description: String,

        sacCode: String,

        quantity: Number,

        unit: String,

        price: Number,

        amount: Number
      }
    ],

    extraCharges: {
      transportation: { type: Number, default: 0 },
      lodging: { type: Number, default: 0 },
      boarding: { type: Number, default: 0 },
      minimumVisit: { type: Number, default: 0 }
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
      materialHandling: String,
      personnel: String,
      machines: String,
      consumables: String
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
  },
  {
    timestamps: true
  }
);

quotationSchema.index({ isDeleted: 1, customerId: 1, status: 1 });

// Named as ServiceQuotation to distinguish it from TrainingQuotation or other generic Quotations
export default mongoose.model("ServiceQuotation", quotationSchema);
