import mongoose from "mongoose";

const scanningRowSchema = new mongoose.Schema({
  skip: { type: String },

  values: [
    {
      probe: { type: String },   // 45L, 45T, etc.
      bp: { type: String },
      mm: { type: String },
      fsh: { type: String }
    }
  ]

}, { _id: false });

const vsscUtSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true
    },
    reportType:{type:String,default:"VSSCUT"},

  reportNo: { type: String, required: true },

  pageNo: { type: String },

  jobDescription: { type: String },

  reportDate: { type: Date },

  weldJointNo: { type: String },

  thicknessOfJob: { type: String },

  surfaceCondition: { type: String },

  customer: { type: String },

  periodOfInspection: { type: String },

  material: { type: String },

  scanningTechnique: {
    type: String,
    enum: ["Contact manual"]
  },

  stageOfInspection: {
    type: String,
    enum: [
      "Before HT",
      "AA Periodic UT",
      "After Ageing",
      "After PPT"
    ]
  },

  equipmentUsed: {
    type: String,
    enum: ["USM-36"]
  },

  couplant: {
    type: String,
    enum: ["Oil+ Grease"]
  },

  areaScanned: { type: String },

  acceptanceStandard: { type: String },

  referenceDatum: { type: String },

  // 🟢 TEST SETUP
  testSetup: {
    angleRange: { type: String },
    normalRange: { type: String },

    standardCalBlock: {
      angle: { type: String },
      normal: { type: String }
    },

    identificationNoOfRefBlock: {
      angle: { type: String },
      normal: {
        type: String}
    }
  },

  // 🟢 ANGLE PROBE CALIBRATION
angleProbeCalibration: {

  frequency: {
    type: String,
    enum: ["4 MHz"]
  },

  size: {
    type: String,
    enum: ["8x9 mm"]
  },

  type: {
    type: String,
    enum: ["MWB"]
  },

  probes: [
    {
      angle: { type: String },   // 45, 60, 70
      serialNo: { type: String }, // 63230, etc.

      modes: [
        {
          mode: { type: String }, // L / T

          values: [
            {
              skip: { type: String },   // 1/2, 1, 1.5, 2
              bp: { type: String },
              mm: { type: String },
              fsh: { type: String }
            }
          ]
        }
      ]
    }
  ],

  dacDb: [
    {
      probe: { type: String }, // 45L, 45T etc.
      value: { type: String }
    }
  ],

  scanningDb: [
    {
      probe: { type: String },
      value: { type: String }
    }
  ]
},

  // 🟢 NORMAL PROBE CALIBRATION
  normalProbeCalibration: {
    probeType: { type: String },
    frequency: {
      type: String,
      enum: ["4 MHz"]
    },
    size: { type: String },
    skip: { type: String },
    dacDb: { type: String },
    scanningDb: { type: String }
  },

  // 🟢 FINAL RESULT
  disposition: {
    type: String,
    enum: ["ACCEPTED", "NOT ACCEPTED"]
  },

  remarks: {
    type: String,
  },

  // 🟢 SIGNATURE SECTION
    finalSection: {

    examinedBy: { type: String },

    qc: {
      name: { type: String },
      signature: { type: String },
      idNo: { type: String },
      date: { type: Date }
    },

    rqs: {
      name: { type: String },
      signature: { type: String },
      idNo: { type: String },
      date: { type: Date }
    },

    inspector: {
      type: [
        {
          name: { type: String },
          qualification: { type: String },
          designation: { type: String },
          signature: { type: String },
          idNo: { type: String },
          date: { type: Date }
        }
      ],
      default: []
    }
  },

  // 🟢 META
  status: {
    type: String,
    enum: ["draft", "final"],
    default: "draft"
  }

}, { timestamps: true });

export default mongoose.model(
  "VSSC_Ultrasonic_Test_Report",
  vsscUtSchema
);