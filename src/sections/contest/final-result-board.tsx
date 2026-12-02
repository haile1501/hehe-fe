import { Contest, Team } from "@/types/contest";
import { getContrastColor } from "@/utils/contest-steps";
import {
  Box,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";

type FinalResultBoardProps = {
  contest: Contest;
};

/**
 * Grand Finale Leaderboard shown at the end of the entire competition.
 * Ranks Round 3 Finalists at the top (by Round 3 / Total score), followed by
 * all eliminated teams from Rounds 1 & 2 with full round-by-round breakdown.
 */
export const FinalResultBoard = ({ contest }: FinalResultBoardProps) => {
  const scoreMode = contest.settings?.round3ScoreMode || "separate";

  const rankedTeams: Team[] = [...(contest.teams || [])].sort((a, b) => {
    const aFin = a.isRound3Finalist ? 1 : 0;
    const bFin = b.isRound3Finalist ? 1 : 0;
    if (bFin !== aFin) return bFin - aFin;

    if (aFin === 1 && scoreMode === "separate") {
      const r3Diff = (b.round3Score || 0) - (a.round3Score || 0);
      if (r3Diff !== 0) return r3Diff;
    }
    return (b.totalScore || 0) - (a.totalScore || 0);
  });

  const top3 = rankedTeams.slice(0, 3);

  return (
    <Box
      height="100%"
      width="100%"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="space-between"
      px={5}
      py={3.5}
      boxSizing="border-box"
      gap={2.5}
      sx={{ overflow: "hidden" }}
    >
      {/* Header */}
      <Stack alignItems="center" spacing={0.5}>
        <Chip
          icon={<EmojiEventsIcon sx={{ color: "#111827 !important" }} />}
          label={`TỔNG KẾT CHƯƠNG TRÌNH • ${contest.name.toUpperCase()}`}
          sx={{
            bgcolor: "#fbbf24",
            color: "#111827",
            fontWeight: 900,
            fontSize: "1rem",
            height: 38,
            px: 2,
          }}
        />
        <Typography
          variant="h2"
          fontWeight={900}
          color="#ffffff"
          sx={{ textShadow: "0 4px 20px rgba(0,0,0,0.5)" }}
        >
          BẢNG XẾP HẠNG CHUNG CUỘC
        </Typography>
      </Stack>

      {/* Top 3 Highlight Cards */}
      {top3.length > 0 && (
        <Stack
          direction="row"
          spacing={3}
          alignItems="flex-end"
          justifyContent="center"
          width="100%"
          maxWidth={1120}
        >
          {[
            { team: top3[1], rank: 2, title: "Á QUÂN", medal: "#cbd5e1", h: 150 },
            { team: top3[0], rank: 1, title: "QUÁN QUÂN", medal: "#fbbf24", h: 185 },
            { team: top3[2], rank: 3, title: "HẠNG BA", medal: "#d97706", h: 135 },
          ].map(({ team, rank, title, medal, h }) => {
            if (!team) return null;
            const bg = team.color || "#2f846f";
            const fg = getContrastColor(bg);
            return (
              <Paper
                key={team.name}
                elevation={10}
                sx={{
                  flex: 1,
                  maxWidth: 340,
                  minHeight: h,
                  borderRadius: 4,
                  bgcolor: bg,
                  border: `4px solid ${medal}`,
                  p: 2.5,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 0.8,
                  boxShadow:
                    rank === 1
                      ? "0 0 36px rgba(251, 191, 36, 0.6)"
                      : "0 10px 24px rgba(0,0,0,0.3)",
                }}
              >
                <Chip
                  icon={<WorkspacePremiumIcon sx={{ color: "#111827 !important" }} />}
                  label={`#${rank} ${title}`}
                  size="small"
                  sx={{
                    bgcolor: medal,
                    color: "#111827",
                    fontWeight: 900,
                    fontSize: "0.85rem",
                  }}
                />
                <Typography
                  variant="h4"
                  fontWeight={900}
                  color={fg}
                  textAlign="center"
                  noWrap
                  sx={{ maxWidth: "100%" }}
                >
                  {team.name}
                </Typography>
                <Typography variant="h4" fontWeight={900} color={fg}>
                  {scoreMode === "separate" && team.isRound3Finalist
                    ? `Chung kết: ${team.round3Score ?? 0}đ`
                    : `${team.totalScore} điểm`}
                </Typography>
                {scoreMode === "separate" && team.isRound3Finalist && (
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color={fg}
                    sx={{ opacity: 0.85 }}
                  >
                    Tổng 3 vòng: {team.totalScore} điểm
                  </Typography>
                )}
              </Paper>
            );
          })}
        </Stack>
      )}

      {/* Full All-Teams Summary Table */}
      <TableContainer
        component={Paper}
        elevation={8}
        sx={{
          width: "100%",
          maxWidth: 1120,
          borderRadius: 3,
          maxHeight: "42vh",
          overflowY: "auto",
        }}
      >
        <Table stickyHeader size="medium">
          <TableHead>
            <TableRow>
              <TableCell
                align="center"
                sx={{ bgcolor: "#0f172a", color: "#fff", fontWeight: 800, fontSize: 17 }}
              >
                Hạng
              </TableCell>
              <TableCell
                sx={{ bgcolor: "#0f172a", color: "#fff", fontWeight: 800, fontSize: 17 }}
              >
                Đội thi
              </TableCell>
              <TableCell
                align="center"
                sx={{ bgcolor: "#0f172a", color: "#fff", fontWeight: 800, fontSize: 17 }}
              >
                Vòng 1
              </TableCell>
              <TableCell
                align="center"
                sx={{ bgcolor: "#0f172a", color: "#fff", fontWeight: 800, fontSize: 17 }}
              >
                Vòng 2
              </TableCell>
              <TableCell
                align="center"
                sx={{ bgcolor: "#0f172a", color: "#fff", fontWeight: 800, fontSize: 17 }}
              >
                Vòng 3
              </TableCell>
              <TableCell
                align="center"
                sx={{ bgcolor: "#0f172a", color: "#fbbf24", fontWeight: 900, fontSize: 18 }}
              >
                Tổng điểm
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rankedTeams.map((team, idx) => (
              <TableRow
                key={team.name}
                sx={{
                  bgcolor: idx === 0 ? "rgba(251, 191, 36, 0.14)" : "#ffffff",
                }}
              >
                <TableCell align="center" sx={{ fontWeight: 900, fontSize: 18 }}>
                  #{idx + 1}
                </TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: 18 }}>
                  <Stack direction="row" spacing={1.2} alignItems="center">
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: "50%",
                        bgcolor: team.color || "#2f846f",
                      }}
                    />
                    <span>{team.name}</span>
                    {team.isRound3Finalist && (
                      <Chip
                        label="Chung kết"
                        size="small"
                        color="warning"
                        sx={{ fontWeight: 700, height: 22 }}
                      />
                    )}
                  </Stack>
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, fontSize: 17 }}>
                  {team.round1Score ?? 0}
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, fontSize: 17 }}>
                  {team.round2Score ?? 0}
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, fontSize: 17 }}>
                  {team.isRound3Finalist ? (team.round3Score ?? 0) : "—"}
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ fontWeight: 900, fontSize: 22, color: "#2f846f" }}
                >
                  {team.totalScore}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
