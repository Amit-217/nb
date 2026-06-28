import Admission from '../models/admissionModel.js';
import Student from '../models/studentModel.js';

/**
 * Cascades batch completion to admissions and students.
 * - Active admissions for the batch → status: "Completed"
 * - Students with no remaining Active admissions → isActive: false
 *
 * @param {mongoose.Types.ObjectId} batchMongoId - The _id of the completed batch
 */
export const cascadeBatchCompletion = async (batchMongoId) => {
    // 1. Find all active admissions for this batch
    const admissions = await Admission.find({
        batchId: batchMongoId,
        status: 'Active',
        isDeleted: false,
    }).select('_id studentId');

    if (!admissions.length) return;

    const admissionIds = admissions.map((a) => a._id);
    const studentIds = [...new Set(admissions.map((a) => a.studentId.toString()))];

    // 2. Mark those admissions as Completed
    await Admission.updateMany(
        { _id: { $in: admissionIds } },
        { status: 'Completed' }
    );

    // 3. Deactivate students who have no remaining Active admissions
    const studentActiveCounts = await Admission.aggregate([
        {
            $match: {
                studentId: { $in: studentIds },
                status: 'Active',
                isDeleted: false
            }
        },
        {
            $group: {
                _id: '$studentId',
                activeCount: { $sum: 1 }
            }
        }
    ]);

    const activeCountMap = studentActiveCounts.reduce((map, entry) => {
        map[entry._id.toString()] = entry.activeCount;
        return map;
    }, {});

    const studentsToDeactivate = studentIds.filter(id => !activeCountMap[id]);
    if (studentsToDeactivate.length > 0) {
        await Student.updateMany(
            { _id: { $in: studentsToDeactivate } },
            { isActive: false }
        );
    }
};
