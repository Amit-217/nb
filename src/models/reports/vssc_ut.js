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
  reportType: { type: String, default: "VSSCUT" },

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

  scanningTechnique: { type: String },

  stageOfInspection: { type: String },

  equipmentUsed: { type: String },

  couplant: { type: String },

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
        type: String
      }
    }
  },

  // 🟢 ANGLE PROBE CALIBRATION
  angleProbeCalibration: {

    frequency: { type: String },

    size: { type: String },

    type: { type: String },

    probe45SerialNo: { type: String },
    probe60SerialNo: { type: String },
    probe70SerialNo: { type: String },

    // Flat calibration table keyed by probe-mode (45L, 45T, 60L, 60T, 70L, 70T)
    calibTable: { type: mongoose.Schema.Types.Mixed },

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
    frequency: { type: String },
    size: { type: String },
    skip: { type: String },
    bp: { type: String },
    dacDb: { type: String },
    scanningDb: { type: String }
  },

  // 🟢 FINAL EVALUATION
  disposition: {
    type: String,
    
  },

  evaluation: {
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
  },

  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

vsscUtSchema.index({ isDeleted: 1, customerId: 1, createdAt: -1 });

export default mongoose.model(
  "VSSC_Ultrasonic_Test_Report",
  vsscUtSchema
);