import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: {
      type: String,
      enum: ['connection_request', 'connection_accepted', 'post_like', 'post_comment', 'job_application', 'message', 'profile_view', 'mention'],
      required: true,
    },
    message: { type: String, required: true },
    link: String,
    isRead: { type: Boolean, default: false },
    data: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
