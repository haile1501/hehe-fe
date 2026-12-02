import { FormEvent, useState } from "react";
import {
  Box,
  TextField,
  Button,
  Stack,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  Chip,
} from "@mui/material";
import { useAuth } from "@/contexts/auth-context";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import { baseApi } from "@/config";
import { useRouter } from "@/hooks/use-router";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";

export const LoginPage = () => {
  const [searchParams] = useSearchParams();
  const queryId = searchParams.get("id");

  const { login } = useAuth();
  const router = useRouter();

  const [contestId, setContestId] = useState(queryId || "");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e?: FormEvent) => {
    e?.preventDefault();
    setError("");

    const trimmedId = contestId.trim();
    const trimmedUser = username.trim();

    if (!trimmedId) {
      setError("Vui lòng nhập mã cuộc thi");
      return;
    }
    if (!trimmedUser) {
      setError("Vui lòng nhập tên đội (hoặc 'viewer' để trình chiếu)");
      return;
    }

    setSubmitting(true);
    try {
      const res = await axios.post(`${baseApi}/contest/contestant/login`, {
        teamName: trimmedUser,
        password,
        contestId: trimmedId,
      });

      if (!res.data) {
        setError("Sai mã cuộc thi, tên đội hoặc mật khẩu");
        return;
      }

      login({
        username: res.data.username,
        role: res.data.role,
        contestId: trimmedId,
        teamColor: res.data.teamColor || null,
      });

      router.push(`/contestant/play?id=${encodeURIComponent(trimmedId)}`);
    } catch {
      setError("Không thể đăng nhập. Kiểm tra lại thông tin cuộc thi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
      }}
    >
      <Paper
        elevation={12}
        component="form"
        onSubmit={handleLogin}
        sx={{
          padding: 5,
          width: "100%",
          maxWidth: 420,
          borderRadius: 4,
          backdropFilter: "blur(12px)",
          backgroundColor: "rgba(255,255,255,0.94)",
          border: "2px solid rgba(47, 132, 111, 0.25)",
        }}
      >
        <Stack spacing={2.5}>
          <Stack alignItems="center" spacing={1}>
            <Chip
              icon={<EmojiEventsIcon sx={{ color: "#fff !important" }} />}
              label="ĐẤU TRƯỜNG NHI KHOA"
              sx={{ bgcolor: "#2f846f", color: "#fff", fontWeight: 800 }}
            />
            <Typography
              variant="h4"
              fontWeight={800}
              textAlign="center"
              color="#0f172a"
            >
              Đăng nhập thi đấu
            </Typography>
          </Stack>

          <TextField
            label="Mã cuộc thi"
            value={contestId}
            onChange={(e) => setContestId(e.target.value)}
            autoComplete="off"
            fullWidth
            required
          />

          <TextField
            label="Tên đội"
            placeholder="Nhập tên đội (hoặc 'viewer')"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="off"
            inputProps={{ autoComplete: "new-username" }}
            fullWidth
            required
          />

          <TextField
            label="Mật khẩu"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            helperText={
              username.trim() === "viewer"
                ? "Chế độ trình chiếu (viewer) không cần mật khẩu"
                : undefined
            }
            fullWidth
          />

          {error && <Alert severity="error">{error}</Alert>}

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={submitting}
            sx={{
              backgroundColor: "#2f846f",
              fontWeight: 800,
              paddingY: 1.4,
              fontSize: "1rem",
              "&:hover": {
                backgroundColor: "#236454",
              },
            }}
          >
            {submitting ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "Vào phòng thi"
            )}
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
};
