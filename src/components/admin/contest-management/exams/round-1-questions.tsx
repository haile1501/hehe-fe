import {
  Box,
  Button,
  Radio,
  Stack,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  IconButton,
  Paper,
  Chip,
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
import { QuestionType } from "@/types/question";
import { Exam } from "@/types/exam";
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

export const Round1Questions = () => {
  const { edittingExam } = useSelector((state) => state.exam);
  const dispatch = useDispatch();
  const notify = useNotify();

  const [draft, setDraft] = useState<QuestionType | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  if (!edittingExam) {
    return <Typography>Không tìm thấy đề thi</Typography>;
  }

  const questions = edittingExam.round1?.questions || [];

  const updateQuestionsList = (nextQuestions: QuestionType[]) => {
    const updatedExam: Exam = {
      ...edittingExam,
      round1: { ...edittingExam.round1, questions: nextQuestions },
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

  const handleAddQuestion = () => {
    setEditingIndex(null);
    setDraft({
      question: "",
      choices: [
        { label: "A", text: "" },
        { label: "B", text: "" },
        { label: "C", text: "" },
        { label: "D", text: "" },
      ],
      correctAnswer: "A",
      time: 30,
      teamAnswers: [],
      explanation: "",
    });
  };

  const handleEditQuestion = (index: number) => {
    const q = questions[index];
    if (!q) return;
    setDraft(JSON.parse(JSON.stringify(q)));
    setEditingIndex(index);
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= questions.length) return;
    const next = [...questions];
    [next[index], next[target]] = [next[target], next[index]];
    updateQuestionsList(next);
  };

  const handleRemoveChoice = (cIndex: number) => {
    if (!draft) return;
    const filtered = draft.choices
      .filter((_, idx) => idx !== cIndex)
      .map((c, idx) => ({ ...c, label: String.fromCharCode(65 + idx) }));
    const nextCorrect = filtered.some((c) => c.label === draft.correctAnswer)
      ? draft.correctAnswer
      : filtered[0]?.label || "A";
    setDraft({ ...draft, choices: filtered, correctAnswer: nextCorrect });
  };

  const handleSaveDraft = () => {
    if (!draft) return;
    if (!draft.question.trim()) {
      notify.warning("Vui lòng nhập nội dung câu hỏi");
      return;
    }
    if (draft.choices.length < 2) {
      notify.warning("Cần tối thiểu 2 đáp án lựa chọn");
      return;
    }
    const next = [...questions];
    if (editingIndex !== null) {
      next[editingIndex] = draft;
    } else {
      next.push(draft);
    }
    updateQuestionsList(next);
    setDraft(null);
    setEditingIndex(null);
    notify.info('Đã cập nhật câu hỏi (nhớ bấm "Lưu đề thi" để lưu lên máy chủ)');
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
            label="Nội dung câu hỏi"
            value={draft.question}
            onChange={(e) => setDraft({ ...draft, question: e.target.value })}
            multiline
            rows={3}
          />

          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <TextField
              type="number"
              size="small"
              label="Thời gian (giây)"
              value={draft.time ?? 30}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  time: Math.max(5, Number(e.target.value) || 30),
                })
              }
              sx={{ width: 150 }}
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

          <Stack spacing={1}>
            <Typography variant="caption" fontWeight={700} color="text.secondary">
              Các phương án lựa chọn (chọn Radio cho đáp án đúng):
            </Typography>
            {draft.choices.map((choice, cIndex) => (
              <Stack key={cIndex} direction="row" alignItems="center" spacing={1}>
                <Radio
                  checked={draft.correctAnswer === choice.label}
                  onChange={() =>
                    setDraft({ ...draft, correctAnswer: choice.label })
                  }
                />
                <Typography fontWeight={800} sx={{ minWidth: 24 }}>
                  {choice.label}.
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  placeholder={`Nội dung đáp án ${choice.label}`}
                  value={choice.text}
                  onChange={(e) => {
                    const nextChoices = draft.choices.map((c, idx) =>
                      idx === cIndex ? { ...c, text: e.target.value } : c,
                    );
                    setDraft({ ...draft, choices: nextChoices });
                  }}
                />
                {draft.choices.length > 2 && (
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleRemoveChoice(cIndex)}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                )}
              </Stack>
            ))}

            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon />}
              sx={{ alignSelf: "flex-start" }}
              onClick={() => {
                const label = String.fromCharCode(65 + draft.choices.length);
                setDraft({
                  ...draft,
                  choices: [...draft.choices, { label, text: "" }],
                });
              }}
            >
              Thêm lựa chọn
            </Button>
          </Stack>

          <TextField
            fullWidth
            size="small"
            label="Giải thích đáp án (tuỳ chọn — hiện khi xem lại/khiếu nại)"
            value={draft.explanation || ""}
            onChange={(e) =>
              setDraft({ ...draft, explanation: e.target.value })
            }
          />

          <Stack direction="row" spacing={1.5}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSaveDraft}
            >
              {editingIndex !== null ? "Cập nhật câu hỏi" : "Thêm vào danh sách"}
            </Button>
            <Button
              color="error"
              variant="outlined"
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
        <Typography color="text.secondary">Chưa có câu hỏi nào ở Vòng 1.</Typography>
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
                  <Chip size="small" label={`Câu ${idx + 1}`} color="primary" sx={{ fontWeight: 800 }} />
                  <Chip size="small" variant="outlined" label={`${q.time ?? 30}s`} />
                </Stack>
                <Typography fontWeight={700} sx={{ whiteSpace: "pre-wrap" }}>
                  {q.question}
                </Typography>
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
                  onClick={() => handleEditQuestion(idx)}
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

            <Stack sx={{ mt: 1 }} spacing={0.3}>
              {q.choices.map((c) => (
                <Typography
                  key={c.label}
                  variant="body2"
                  color={q.correctAnswer === c.label ? "success.main" : "text.primary"}
                  fontWeight={q.correctAnswer === c.label ? 800 : 400}
                >
                  {c.label}. {c.text} {q.correctAnswer === c.label && "✓"}
                </Typography>
              ))}
            </Stack>
          </Paper>

          {editingIndex === idx && renderEditor()}
        </Box>
      ))}

      {!draft && (
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddQuestion}
          sx={{ alignSelf: "flex-start" }}
        >
          Thêm câu hỏi Vòng 1
        </Button>
      )}

      {editingIndex === null && renderEditor()}

      <Dialog open={deleteIndex !== null} onClose={() => setDeleteIndex(null)}>
        <DialogTitle>Xác nhận xoá</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bạn có chắc muốn xoá Câu {(deleteIndex ?? 0) + 1} khỏi Vòng 1?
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
