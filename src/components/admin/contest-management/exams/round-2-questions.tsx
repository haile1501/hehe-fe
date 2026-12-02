import {
  Box,
  Button,
  Stack,
  TextField,
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { useDispatch, useSelector } from "@/redux/store";
import { useState } from "react";
import { Exam } from "@/types/exam";
import { QuestionType } from "@/types/question";
import { updateEdittingExam } from "@/redux/slices/exam";
import { useNotify } from "@/contexts/notification-context";

const uploadToCloudinary = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "harryle");
  const res = await fetch(
    "https://api.cloudinary.com/v1_1/dfo2moaod/image/upload",
    { method: "POST", body: formData },
  );
  const data = await res.json();
  return data.secure_url as string;
};

export const Round2Questions = () => {
  const { edittingExam } = useSelector((state) => state.exam);
  const dispatch = useDispatch();
  const notify = useNotify();

  const [draft, setDraft] = useState<QuestionType | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  if (!edittingExam) {
    return <Typography>Không tìm thấy đề thi</Typography>;
  }

  const questions = edittingExam.round2?.questions || [];

  const updateQuestionsList = (nextQuestions: QuestionType[]) => {
    const updatedExam: Exam = {
      ...edittingExam,
      round2: { ...edittingExam.round2, questions: nextQuestions },
    };
    dispatch(updateEdittingExam(updatedExam));
  };

  const handleImageChange = async (file: File | null) => {
    if (!draft) return;
    if (!file) {
      setDraft({ ...draft, image: "" });
      return;
    }
    try {
      const imageUrl = await uploadToCloudinary(file);
      setDraft((prev) => (prev ? { ...prev, image: imageUrl } : null));
      notify.success("Đã tải ảnh lên!");
    } catch {
      notify.error("Upload ảnh thất bại!");
    }
  };

  const handleAdd = () => {
    setEditingIndex(null);
    setDraft({
      question: "",
      choices: [{ label: "", text: "" }],
      correctAnswer: "",
      time: 60,
      teamAnswers: [],
    });
  };

  const handleEdit = (idx: number) => {
    const q = questions[idx];
    if (!q) return;
    const cloned: QuestionType = JSON.parse(JSON.stringify(q));
    cloned.correctAnswer = cloned.correctAnswer || cloned.choices?.[0]?.text || "";
    cloned.time = cloned.time || 60;
    setDraft(cloned);
    setEditingIndex(idx);
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= questions.length) return;
    const next = [...questions];
    [next[index], next[target]] = [next[target], next[index]];
    updateQuestionsList(next);
  };

  const handleSave = () => {
    if (!draft) return;
    if (!draft.question.trim()) {
      notify.warning("Vui lòng nhập nội dung câu hỏi");
      return;
    }
    const clean: QuestionType = {
      ...draft,
      choices: [{ label: "", text: draft.correctAnswer || "" }],
      correctAnswer: draft.correctAnswer || "",
    };
    const next = [...questions];
    if (editingIndex !== null) {
      next[editingIndex] = clean;
    } else {
      next.push(clean);
    }
    updateQuestionsList(next);
    setDraft(null);
    setEditingIndex(null);
    notify.info('Đã cập nhật câu hỏi Vòng 2 (bấm "Lưu đề thi" để lưu)');
  };

  const renderEditor = () => {
    if (!draft) return null;
    return (
      <Paper
        variant="outlined"
        sx={{ p: 2.5, mt: 1.5, border: "1.5px dashed #2f846f", borderRadius: 2, bgcolor: "#f8fafc" }}
      >
        <Stack spacing={2}>
          <TextField
            fullWidth
            label="Nội dung câu hỏi (Ngôi sao)"
            value={draft.question}
            onChange={(e) => setDraft({ ...draft, question: e.target.value })}
            multiline
            rows={4}
          />

          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <TextField
              type="number"
              size="small"
              label="Thời gian gợi ý (giây)"
              value={draft.time ?? 60}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  time: Math.max(5, Number(e.target.value) || 60),
                })
              }
              sx={{ width: 170 }}
              inputProps={{ min: 5 }}
            />
            <Button variant="outlined" size="small" component="label">
              Tải ảnh minh hoạ
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={(e) =>
                  e.target.files?.[0] && handleImageChange(e.target.files[0])
                }
              />
            </Button>
            {draft.image && (
              <Stack direction="row" spacing={1} alignItems="center">
                <img
                  src={draft.image}
                  alt="Preview"
                  style={{ height: 48, borderRadius: 6 }}
                />
                <Button
                  size="small"
                  color="error"
                  onClick={() => handleImageChange(null)}
                >
                  Xoá ảnh
                </Button>
              </Stack>
            )}
          </Stack>

          <TextField
            fullWidth
            label="Đáp án / Gợi ý chấm điểm"
            value={draft.correctAnswer || ""}
            onChange={(e) =>
              setDraft({
                ...draft,
                correctAnswer: e.target.value,
                choices: [{ label: "", text: e.target.value }],
              })
            }
            multiline
            rows={2}
          />

          <Stack direction="row" spacing={1.5}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSave}
            >
              {editingIndex !== null ? "Cập nhật" : "Thêm vào danh sách"}
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<CloseIcon />}
              onClick={() => {
                setDraft(null);
                setEditingIndex(null);
              }}
            >
              Huỷ
            </Button>
          </Stack>
        </Stack>
      </Paper>
    );
  };

  return (
    <Stack spacing={2.5}>
      {questions.length === 0 && !draft && (
        <Typography color="text.secondary">Chưa có câu hỏi nào ở Vòng 2.</Typography>
      )}

      {questions.map((q, idx) => (
        <Box key={idx}>
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: editingIndex === idx ? "#fffbeb" : "#fff",
            }}
          >
            <Stack direction="row" justifyContent="space-between" gap={2}>
              <Box flex={1}>
                <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                  <Chip
                    size="small"
                    color="warning"
                    label={`Ngôi sao ${idx + 1}`}
                    sx={{ fontWeight: 800 }}
                  />
                  <Chip size="small" variant="outlined" label={`${q.time ?? 60}s`} />
                </Stack>
                <Typography fontWeight={700} sx={{ whiteSpace: "pre-wrap" }}>
                  {q.question}
                </Typography>
                {(q.correctAnswer || q.choices?.[0]?.text) && (
                  <Typography variant="body2" color="success.main" mt={0.5}>
                    Đáp án: {q.correctAnswer || q.choices?.[0]?.text}
                  </Typography>
                )}
              </Box>

              <Stack direction="row" spacing={0.5} alignItems="flex-start">
                <Tooltip title="Lên">
                  <span>
                    <IconButton
                      size="small"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                    >
                      <ArrowUpwardIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title="Xuống">
                  <span>
                    <IconButton
                      size="small"
                      disabled={idx === questions.length - 1}
                      onClick={() => handleMove(idx, 1)}
                    >
                      <ArrowDownwardIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <IconButton
                  size="small"
                  color="primary"
                  onClick={() => handleEdit(idx)}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => setDeleteIndex(idx)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Stack>
            </Stack>

            {q.image && (
              <Box
                component="img"
                src={q.image}
                sx={{ mt: 1, maxWidth: 260, borderRadius: 1, display: "block" }}
              />
            )}
          </Paper>
          {editingIndex === idx && renderEditor()}
        </Box>
      ))}

      {!draft && (
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAdd}
          sx={{ alignSelf: "flex-start" }}
        >
          Thêm ngôi sao Vòng 2
        </Button>
      )}

      {editingIndex === null && renderEditor()}

      <Dialog open={deleteIndex !== null} onClose={() => setDeleteIndex(null)}>
        <DialogTitle>Xác nhận xoá</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bạn có chắc muốn xoá Ngôi sao {(deleteIndex ?? 0) + 1} khỏi Vòng 2?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteIndex(null)}>Huỷ</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              if (deleteIndex !== null) {
                updateQuestionsList(
                  questions.filter((_, i) => i !== deleteIndex),
                );
              }
              setDeleteIndex(null);
            }}
          >
            Xoá
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
