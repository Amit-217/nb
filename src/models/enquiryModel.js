import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    enquiryId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    mobile: {
      type: String,
      required: true,
      match: /^[0-9]{10}$/
    },

    email: {
      type: String,
      default: null
    },

    city: {
      type: String,
      default: null
    },

    courseInterestedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true
    },

    enquiryDate: {
      type: Date,
      default: Date.now
    },

    source: {
      type: String,
      enum: ["Walk-in", "Call", "Website", "Reference"],
      default: "Walk-in"
    },

    status: {
      type: String,
      enum: ["New", "Follow-up", "Converted", "Not Interested"],
      default: "New"
    },

    remarks: [
      {
        note: { type: String, required: true },
        date: { type: Date, default: Date.now },
        author: { type: String } // e.g. Staff name who made the note
      }
    ],

    nextFollowUpDate: {
      type: Date,
      default: null
    },

    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      default: null
    },

    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model("Enquiry", enquirySchema);
