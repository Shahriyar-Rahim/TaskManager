import mongoose from "mongoose"

const taskSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: "true",
        completed: {
            type: Boolean,
            default: false
        },
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
    targetDate: { type: Date, default: null },
}, {
    timestamps: true
})

export default mongoose.model("Task", taskSchema)