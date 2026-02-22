/**
 * Auto-calculate the score for a test submission.
 * Compares selected options against correct options in the question bank.
 * 
 * @param {Array} questions - Array of Question documents from the DB
 * @param {Array} answers   - Array of { questionId, selectedOption } from student
 * @returns {number} - Total score earned
 */
export const calculateScore = (questions, answers) => {
    let score = 0;

    for (const ans of answers) {
        const question = questions.find(q => q._id.equals(ans.questionId));
        if (question && question.correctOption === ans.selectedOption) {
            score += question.marks;
        }
    }

    return score;
};
