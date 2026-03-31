import client from "./client";

export const analyzeResume = async (payload) => {
  const { data } = await client.post("/analyze", payload);
  return data;
};

export const improveResumeLine = async (payload) => {
  const { data } = await client.post("/improve", payload);
  return data;
};

export const matchJobDescription = async (payload) => {
  const { data } = await client.post("/match-job", payload);
  return data;
};

export const uploadResumeFile = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await client.post("/upload-resume", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
};

export const analyzeUploadedResume = async (file, jobRole) => {
  const formData = new FormData();
  formData.append("file", file);

  if (jobRole?.trim()) {
    formData.append("job_role", jobRole.trim());
  }

  const { data } = await client.post("/analyze-upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
};

export const exportResumePdf = async (payload) => {
  const response = await client.post("/export/pdf", payload, {
    responseType: "blob",
  });
  return response;
};

export const exportResumeDocx = async (payload) => {
  const response = await client.post("/export/docx", payload, {
    responseType: "blob",
  });
  return response;
};

export const saveResumeVersion = async (payload) => {
  const { data } = await client.post("/versions", payload);
  return data;
};

export const fetchResumeVersions = async () => {
  const { data } = await client.get("/versions");
  return data;
};

export const fetchResumeVersionById = async (versionId) => {
  const { data } = await client.get(`/versions/${versionId}`);
  return data;
};

export const deleteResumeVersion = async (versionId) => {
  await client.delete(`/versions/${versionId}`);
};
