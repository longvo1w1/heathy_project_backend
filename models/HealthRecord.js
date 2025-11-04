const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    weight: { type: Number, required: true }, // (kg)
    height: { type: Number, required: true }, // (m)
    bloodPressure: {
        systolic: { type: Number },
        diastolic: { type: Number }
    },
    heartRate: { type: Number }, // (bpm)
    bloodSugar: { type: Number }, // (mg/dL)
    bmi: { type: Number },
    bmiClassification: { type: String },
}, { timestamps: true });

// Tự động tính BMI
healthRecordSchema.pre('save', function(next) {
    if (this.isModified('weight') || this.isModified('height')) {
        if (this.height > 0) {
            this.bmi = this.weight / (this.height * this.height);
            this.bmiClassification = classifyBMI(this.bmi);
        }
    }
    next();
});

function classifyBMI(bmi) {
    if (bmi < 18.5) return 'Gầy';
    if (bmi >= 18.5 && bmi < 24.9) return 'Bình thường';
    if (bmi >= 25 && bmi < 29.9) return 'Thừa cân';
    return 'Béo phì';
}

module.exports = mongoose.model('HealthRecord', healthRecordSchema);