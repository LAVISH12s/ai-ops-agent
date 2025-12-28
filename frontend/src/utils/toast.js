import toast from "react-hot-toast";

export const notifyApprove = () =>
  toast.success("Action approved and queued");

export const notifyReject = () =>
  toast("Action rejected", { icon: "⚠️" });

export const notifyFail = () =>
  toast.error("Action failed. Retry scheduled");