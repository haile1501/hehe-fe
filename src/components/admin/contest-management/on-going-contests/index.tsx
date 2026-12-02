import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { ContestCard } from "./contest-card";
import { useDispatch, useSelector } from "@/redux/store";
import { cloneContest, deleteContest, resetContestApi, getAllContest } from "@/redux/slices/contest";
import { useNotify } from "@/contexts/notification-context";
import { useRouter } from "@/hooks/use-router";
import { Contest } from "@/types/contest";

export const OnGoingContest = () => {
  const { allContest } = useSelector((state) => state.contest);
  const dispatch = useDispatch();
  const notify = useNotify();
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<Contest | null>(null);

  const handleClone = async (contest: Contest) => {
    try {
      const cloned = await dispatch(
        cloneContest(contest._id, {
          name: `${contest.name} (Bản sao)`,
          keepTeams: true,
        }),
      );
      notify.success(`Đã nhân bản "${cloned.name}"!`);
    } catch {
      notify.error("Không thể nhân bản cuộc thi");
    }
  };

  const handleReset = async (contest: Contest) => {
    try {
      await dispatch(resetContestApi(contest._id, { scope: "all" }));
      await dispatch(getAllContest());
      notify.success(`Đã đặt lại "${contest.name}" về trạng thái ban đầu!`);
    } catch {
      notify.error("Lỗi khi đặt lại cuộc thi");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteContest(deleteTarget._id));
      notify.success(`Đã xoá cuộc thi "${deleteTarget.name}"`);
    } catch {
      notify.error("Không thể xoá cuộc thi");
    } finally {
      setDeleteTarget(null);
    }
  };

  if (allContest.length === 0) {
    return (
      <Paper sx={{ p: 6, textAlign: "center", borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Chưa có cuộc thi nào được tạo
        </Typography>
        <Typography color="text.secondary" mb={3}>
          Hãy chuyển sang tab "Ngân hàng Đề thi" để tạo đề và khởi tạo cuộc thi mới.
        </Typography>
        <Button
          variant="contained"
          onClick={() => router.push("/admin/contests?tab=1")}
        >
          Đi tới Ngân hàng Đề thi
        </Button>
      </Paper>
    );
  }

  return (
    <Stack spacing={3}>
      <Grid container spacing={3}>
        {allContest.map((contest) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={contest._id}>
            <ContestCard
              contest={contest}
              onClone={() => handleClone(contest)}
              onReset={() => handleReset(contest)}
              onDelete={() => setDeleteTarget(contest)}
            />
          </Grid>
        ))}
      </Grid>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={800}>Xác nhận xoá cuộc thi</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bạn có chắc muốn xoá cuộc thi <strong>{deleteTarget?.name}</strong>?
            Thao tác này không thể hoàn tác.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Huỷ</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmDelete}
          >
            Xoá cuộc thi
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
