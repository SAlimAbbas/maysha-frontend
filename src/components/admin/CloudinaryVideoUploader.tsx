"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, X, CheckCircle2, Film, Loader2 } from "lucide-react";

interface CloudinaryVideoUploaderProps {
  onUploadSuccess: (payload: {
    videoUrl: string;
    thumbnailUrl: string;
    durationSeconds?: number;
  }) => void;
  folder?: string;
  label?: string;
  currentVideoUrl?: string;
}

function derivePosterUrl(videoUrl: string): string {
  if (!videoUrl) return "";
  if (videoUrl.includes("res.cloudinary.com") && videoUrl.includes("/video/upload/")) {
    return videoUrl
      .replace("/video/upload/", "/video/upload/so_0,f_jpg,q_auto:good,w_540,c_limit/")
      .replace(/\.(mp4|mov|webm|m4v|avi|mkv)(\?.*)?$/i, ".jpg$2");
  }
  return "";
}

function deriveOptimizedVideoUrl(videoUrl: string): string {
  if (!videoUrl) return "";
  if (videoUrl.includes("res.cloudinary.com") && videoUrl.includes("/video/upload/")) {
    if (videoUrl.includes("q_auto") && videoUrl.includes("w_")) {
      return videoUrl;
    }
    return videoUrl.replace(
      "/video/upload/",
      "/video/upload/f_auto,q_auto:good,vc_auto,w_720,c_limit/"
    );
  }
  return videoUrl;
}

export default function CloudinaryVideoUploader({
  onUploadSuccess,
  folder = "maysha/shorts",
  label = "Upload Optimized Video to Cloudinary",
  currentVideoUrl,
}: CloudinaryVideoUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentVideoUrl || null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const readVideoDuration = (file: File): Promise<number | undefined> => {
    return new Promise((resolve) => {
      try {
        const videoEl = document.createElement("video");
        videoEl.preload = "metadata";
        const objectUrl = URL.createObjectURL(file);
        videoEl.onloadedmetadata = () => {
          const duration = Number.isFinite(videoEl.duration)
            ? Math.round(videoEl.duration)
            : undefined;
          URL.revokeObjectURL(objectUrl);
          resolve(duration);
        };
        videoEl.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          resolve(undefined);
        };
        videoEl.src = objectUrl;
      } catch {
        resolve(undefined);
      }
    });
  };

  const handleUploadFile = async (file: File) => {
    if (!file.type || !file.type.startsWith("video/")) {
      setErrorMessage("Please select a valid video file (MP4, MOV, WebM).");
      return;
    }

    // 100MB safety cap for direct browser -> Cloudinary upload
    if (file.size > 100 * 1024 * 1024) {
      setErrorMessage("Video file exceeds 100MB limit. Please compress below 100MB.");
      return;
    }

    setIsUploading(true);
    setProgress(0);
    setErrorMessage(null);

    try {
      const durationSeconds = await readVideoDuration(file);
      const timestamp = Math.round(Date.now() / 1000);
      const eager = "f_mp4,vc_h264,q_auto:good,w_720,c_limit";

      // 1. Request signed upload params from BFF
      const signRes = await fetch("/api/bff/upload/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          paramsToSign: {
            folder,
            timestamp,
            eager,
            eager_async: "true",
          },
        }),
      });

      const signData = await signRes.json();
      if (!signRes.ok || !signData.signature) {
        throw new Error(signData.message || "Unable to authorize Cloudinary video upload.");
      }

      // 2. Direct signed XHR upload to Cloudinary video endpoint (shows real progress)
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signData.apiKey);
      formData.append("timestamp", String(signData.timestamp));
      formData.append("signature", signData.signature);
      formData.append("folder", signData.folder);
      formData.append("eager", eager);
      formData.append("eager_async", "true");

      const uploadData: any = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(
          "POST",
          `https://api.cloudinary.com/v1_1/${signData.cloudName}/video/upload`
        );

        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
            setProgress(pct);
          }
        };

        xhr.onload = () => {
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve(parsed);
            } else {
              reject(new Error(parsed?.error?.message || "Cloudinary video upload failed."));
            }
          } catch {
            reject(new Error("Invalid response from Cloudinary."));
          }
        };

        xhr.onerror = () => reject(new Error("Network error during video upload."));
        xhr.send(formData);
      });

      setProgress(100);
      const optimizedUrl = deriveOptimizedVideoUrl(uploadData.secure_url);
      const posterUrl = derivePosterUrl(uploadData.secure_url);

      setPreviewUrl(optimizedUrl);
      onUploadSuccess({
        videoUrl: optimizedUrl,
        thumbnailUrl: posterUrl,
        durationSeconds:
          durationSeconds ||
          (uploadData.duration ? Math.round(uploadData.duration) : undefined),
      });
    } catch (err: any) {
      setErrorMessage(err.message || "Video upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUploadFile(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-[13px] font-semibold text-[#1A1A1A] block">
          {label}
        </label>
        <span className="text-[11px] font-medium text-[#4E5942] bg-[#EDF3E8] px-2 py-0.5 rounded-full">
          Auto-Optimized 720p · Cloudinary
        </span>
      </div>

      {previewUrl ? (
        <div className="flex items-start gap-4 p-3 border border-[#E8E3DA] rounded-xs bg-[#FBF9F5]">
          <div className="relative w-24 aspect-[9/16] rounded-2xs overflow-hidden bg-black shrink-0 border border-[#E8E3DA]">
            <video
              src={previewUrl}
              poster={derivePosterUrl(previewUrl)}
              controls
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 space-y-2 min-w-0">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#386641]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Optimized video ready for streaming</span>
            </div>
            <p className="text-[11px] text-[#736E67] break-all line-clamp-2 font-mono">
              {previewUrl}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 bg-white border border-[#E8E3DA] hover:border-[#1A1A1A] text-[#1A1A1A] text-[12px] font-semibold rounded-2xs cursor-pointer"
              >
                Replace Video
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl(null);
                  onUploadSuccess({ videoUrl: "", thumbnailUrl: "" });
                }}
                className="px-3 py-1.5 bg-[#FDF2F0] border border-[#F5C2BC] hover:border-[#A94438] text-[#A94438] text-[12px] font-semibold rounded-2xs flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xs p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[140px] ${
            isDragging
              ? "border-[#4E5942] bg-[#EDF3E8]/50"
              : "border-[#E8E3DA] bg-[#FBF9F5] hover:border-[#1A1A1A] hover:bg-[#EFECE4]/40"
          }`}
        >
          {isUploading ? (
            <div className="w-full max-w-xs space-y-2.5">
              <div className="flex items-center justify-center gap-2 text-[#4E5942]">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-[13px] font-semibold">
                  Uploading & Optimizing ({progress}%)
                </span>
              </div>
              <div className="w-full h-2 bg-[#E8E3DA] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#4E5942] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-[11px] text-[#736E67]">
                Compressing for fast mobile playback via Cloudinary CDN...
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="w-10 h-10 rounded-full bg-[#EFECE4] flex items-center justify-center mx-auto text-[#4E5942]">
                <Film className="w-5 h-5" />
              </div>
              <p className="text-[13px] font-semibold text-[#1A1A1A]">
                Click or Drag & Drop Vertical Video (9:16)
              </p>
              <p className="text-[11px] text-[#736E67]">
                MP4, MOV or WebM · Auto-transcoded to lightweight 720p stream
              </p>
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <p className="text-[12px] text-[#A94438] font-medium">{errorMessage}</p>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/webm,video/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
