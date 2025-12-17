const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const AI_SERVICE_URL = 'http://127.0.0.1:8000/predict'; 

exports.detectFood = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Vui lòng gửi file ảnh!" });
        }

        console.log("Node.js: Đang gửi ảnh sang AI Service...");

        const formData = new FormData();
        formData.append('file', fs.createReadStream(req.file.path));

        const aiResponse = await axios.post(AI_SERVICE_URL, formData, {
            headers: { ...formData.getHeaders() }
        });

        fs.unlinkSync(req.file.path);


        console.log("Kết quả từ AI:", aiResponse.data);
        return res.json(aiResponse.data);

    } catch (error) {
        console.error("Lỗi gọi AI:", error.message);
        if (req.file) fs.unlinkSync(req.file.path); 
        return res.status(500).json({ message: "Lỗi Server", error: error.message });
    }
};