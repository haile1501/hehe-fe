import { useState } from "react";
import {
  Button,
  Grid,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TextField,
  Paper,
  Typography,
} from "@mui/material";
import { Exam } from "@/types/exam";
import { ExamCard } from "./exam-card";
import AddIcon from "@mui/icons-material/Add";
import { useDispatch, useSelector } from "@/redux/store";
import { createExam, deleteExam } from "@/redux/slices/exam";
import { useNotify } from "@/contexts/notification-context";
import { useRouter } from "@/hooks/use-router";

export const ExamList = () => {
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);
  const { allExam } = useSelector((state) => state.exam);
  const dispatch = useDispatch();
  const notify = useNotify();
  const router = useRouter();

  const handleCreate = async () => {
    if (!newName.trim()) {
      notify.warning("Vui lòng nhập tên đề thi");
      return;
    }

    try {
      const created = await dispatch(
        createExam({
          name: newName.trim(),
          round1: { questions: [] },
          round2: { questions: [] },
          round3: { questions: [] },
        }),
      );
      notify.success("Đã tạo đề thi mới!");
      setNewName("");
      setOpen(false);
      if (created?._id) {
        router.push(`/admin/contests/edit-exam?id=${created._id}`);
      }
    } catch {
      notify.error("Không thể tạo đề thi");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteExam(deleteTarget._id));
      notify.success(`Đã xoá đề thi "${deleteTarget.name}"`);
    } catch {
      notify.error("Lỗi khi xoá đề thi");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <Stack spacing={3}>
      <Button
        variant="contained"
        sx={{ alignSelf: "flex-end", fontWeight: 700 }}
        startIcon={<AddIcon />}
        onClick={() => setOpen(true)}
      >
        Tạo đề thi mới
      </Button>

      {allExam.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: "center", borderRadius: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Chưa có đề thi nào
          </Typography>
          <Typography color="text.secondary" mb={2}>
            Bấm "Tạo đề thi mới" để soạn bộ câu hỏi cho 3 vòng thi.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {allExam.map((exam) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={exam._id}>
              <ExamCard
                exam={exam}
                onDelete={() => setDeleteTarget(exam)}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={800}>Tạo đề thi mới</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            label="Tên đề thi"
            placeholder="VD: Đấu Trường Nhi Khoa 2026 - Chung Kết"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            fullWidth
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Huỷ</Button>
          <Button variant="contained" onClick={handleCreate}>
            Tạo & Soạn câu hỏi
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={800}>Xác nhận xoá đề thi</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bạn có chắc muốn xoá đề thi <strong>{deleteTarget?.name}</strong>?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Huỷ</Button>
          <Button color="error" variant="contained" onClick={handleConfirmDelete}>
            Xoá
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
