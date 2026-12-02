import { TabPanel } from "@/components/tab-panel";
import {
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SaveIcon from "@mui/icons-material/Save";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useDispatch, useSelector } from "@/redux/store";
import {
  createContest,
  getExamById,
  updateEdittingExam,
  updateExam,
} from "@/redux/slices/exam";
import { Round1Questions } from "@/components/admin/contest-management/exams/round-1-questions";
import { Round2Questions } from "@/components/admin/contest-management/exams/round-2-questions";
import { Round3Questions } from "@/components/admin/contest-management/exams/round-3-questions";
import { useRouter } from "@/hooks/use-router";
import { useNotify } from "@/contexts/notification-context";

export const ExamEditPage = () => {
  const [tab, setTab] = useState(0);
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const dispatch = useDispatch();
  const { push } = useRouter();
  const notify = useNotify();
  const { edittingExam } = useSelector((state) => state.exam);

  const [openDialog, setOpenDialog] = useState(false);
  const [contestName, setContestName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(getExamById(id)).catch(() =>
        notify.error("Không tải được đề thi"),
      );
    }
  }, [id, dispatch, notify]);

  const handleSaveExam = async () => {
    if (!edittingExam) {
      notify.warning("Không có dữ liệu để lưu");
      return false;
    }
    try {
      setSaving(true);
      await dispatch(updateExam(edittingExam._id, edittingExam));
      notify.success("Đã lưu đề thi thành công!");
      return true;
    } catch {
      notify.error("Có lỗi xảy ra khi lưu đề thi");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveContest = async () => {
    if (!edittingExam) return;
    if (!contestName.trim()) {
      notify.warning("Vui lòng nhập tên cuộc thi");
      return;
    }

    try {
      setSaving(true);
      // Automatically persist latest exam edits before creating contest!
      await dispatch(updateExam(edittingExam._id, edittingExam));
      const created = await dispatch(
        createContest(edittingExam._id, contestName.trim()),
      );
      notify.success("Đã tạo cuộc thi mới!");
      setOpenDialog(false);
      setContestName("");
      if (created?._id) {
        push(`/admin/contests/control?id=${created._id}`);
      }
    } catch {
      notify.error("Có lỗi xảy ra khi tạo cuộc thi");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => push("/admin/contests?tab=1")}
        sx={{ mb: 1 }}
      >
        Quay lại danh sách đề
      </Button>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={2}
        mb={2}
      >
        <TextField
          variant="standard"
          value={edittingExam?.name || ""}
          onChange={(e) => {
            if (!edittingExam) return;
            dispatch(
              updateEdittingExam({ ...edittingExam, name: e.target.value }),
            );
          }}
          InputProps={{
            style: { fontSize: "1.45rem", fontWeight: 800, color: "#0f172a" },
          }}
          sx={{ minWidth: 240, flex: 1 }}
        />

        <Stack direction="row" spacing={1.5}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSaveExam}
            disabled={saving}
            sx={{ fontWeight: 700 }}
          >
            {saving ? "Đang lưu..." : "Lưu đề thi"}
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<AddIcon />}
            onClick={() => {
              setContestName(edittingExam?.name || "");
              setOpenDialog(true);
            }}
            sx={{ fontWeight: 700 }}
          >
            Tạo cuộc thi từ đề này
          </Button>
        </Stack>
      </Stack>

      <Stack spacing={3}>
        <Box>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            aria-label="exam edit tabs"
          >
            <Tab
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>Vòng 1 (Trắc nghiệm)</span>
                  <Chip
                    size="small"
                    label={edittingExam?.round1?.questions?.length || 0}
                  />
                </Stack>
              }
            />
            <Tab
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>Vòng 2 (Ngôi sao)</span>
                  <Chip
                    size="small"
                    label={edittingExam?.round2?.questions?.length || 0}
                  />
                </Stack>
              }
            />
            <Tab
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>Vòng 3 (Chung kết)</span>
                  <Chip
                    size="small"
                    label={edittingExam?.round3?.questions?.length || 0}
                  />
                </Stack>
              }
            />
          </Tabs>
          <Divider />
        </Box>

        <TabPanel value={tab} index={0}>
          <Round1Questions />
        </TabPanel>
        <TabPanel value={tab} index={1}>
          <Round2Questions />
        </TabPanel>
        <TabPanel value={tab} index={2}>
          <Round3Questions />
        </TabPanel>
      </Stack>

      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle fontWeight={800}>Tạo cuộc thi mới</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Đề thi sẽ tự động được lưu trước khi khởi tạo phòng thi.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            label="Tên cuộc thi"
            value={contestName}
            onChange={(e) => setContestName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSaveContest()}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Huỷ</Button>
          <Button
            variant="contained"
            onClick={handleSaveContest}
            disabled={saving}
          >
            Tạo & Vào điều khiển
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
