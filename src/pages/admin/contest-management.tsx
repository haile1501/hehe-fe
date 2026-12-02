import { useState, useEffect } from "react";
import {
  Container,
  Tabs,
  Tab,
  Box,
  Divider,
  Stack,
  CircularProgress,
  Typography,
} from "@mui/material";
import { OnGoingContest } from "@/components/admin/contest-management/on-going-contests";
import { ExamList } from "@/components/admin/contest-management/exams";
import { TabPanel } from "@/components/tab-panel";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "@/redux/store";
import { getAllExam } from "@/redux/slices/exam";
import { getAllContest } from "@/redux/slices/contest";
import { useNotify } from "@/contexts/notification-context";

export const ContestManagementPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = parseInt(searchParams.get("tab") || "0", 10);
  const [tab, setTab] = useState(tabFromUrl);
  const dispatch = useDispatch();
  const notify = useNotify();
  const { loading: examLoading } = useSelector((state) => state.exam);
  const { loading: contestLoading } = useSelector((state) => state.contest);

  useEffect(() => {
    setTab(Number.isNaN(tabFromUrl) ? 0 : tabFromUrl);
  }, [tabFromUrl]);

  useEffect(() => {
    if (tab === 1) {
      dispatch(getAllExam()).catch(() => notify.error("Không tải được danh sách đề thi"));
    } else if (tab === 0) {
      dispatch(getAllContest()).catch(() => notify.error("Không tải được danh sách cuộc thi"));
    }
  }, [tab, dispatch, notify]);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
    setSearchParams({ tab: newValue.toString() });
  };

  return (
    <Container maxWidth="lg">
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" fontWeight={900} color="#0f172a" gutterBottom>
            Quản lý Đấu Trường
          </Typography>
          <Tabs
            value={tab}
            onChange={handleChange}
            aria-label="contest management tabs"
          >
            <Tab label="Cuộc thi đã tạo" sx={{ fontWeight: 700 }} />
            <Tab label="Ngân hàng Đề thi" sx={{ fontWeight: 700 }} />
          </Tabs>
          <Divider />
        </Box>

        <TabPanel value={tab} index={0}>
          {contestLoading ? (
            <Stack width="100%" py={10} alignItems="center" justifyContent="center">
              <CircularProgress size={60} />
            </Stack>
          ) : (
            <OnGoingContest />
          )}
        </TabPanel>

        <TabPanel value={tab} index={1}>
          {examLoading ? (
            <Stack width="100%" py={10} alignItems="center" justifyContent="center">
              <CircularProgress size={60} />
            </Stack>
          ) : (
            <ExamList />
          )}
        </TabPanel>
      </Stack>
    </Container>
  );
};
