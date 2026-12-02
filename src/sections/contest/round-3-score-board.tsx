import { Contest } from "@/types/contest";
import { getContrastColor, getRound3Finalists } from "@/utils/contest-steps";
import { Box, Chip, Paper, Stack, Typography } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";

type Round3ScoreboardProps = {
  contest: Contest;
};

/**
 * Dedicated Head-to-Head 2-Team Scoreboard for Round 3.
 * Per BTC feedback: shows ONLY the 2 finalist teams competing directly in Round 3,
 * keeping eliminated teams strictly for the Final Summary Board.
 */
export const Round3Scoreboard = ({ contest }: Round3ScoreboardProps) => {
  const finalists = getRound3Finalists(contest);
  const qIdx = contest.round3.currentQuestion;
  const scoreMode = contest.settings?.round3ScoreMode || "separate";

  const getPrimaryScore = (team: Contest["teams"][number]) =>
    scoreMode === "cumulative" ? team.totalScore : team.round3Score || 0;

  const maxScore = Math.max(...finalists.map(getPrimaryScore), 0);

  return (
    <Box
      height="100%"
      width="100%"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      px={5}
      py={4}
      boxSizing="border-box"
      gap={4}
    >
      <Stack alignItems="center" spacing={1}>
        <Chip
          label={`VÒNG 3 • CHUNG KẾT ĐỐI KHÁNG • SAU CÂU ${qIdx + 1}/${contest.round3.questions.length}`}
          sx={{
            bgcolor: "#b91c1c",
            color: "#fff",
            fontWeight: 900,
            fontSize: "1.05rem",
            height: 40,
            px: 2,
            border: "2px solid rgba(255,255,255,0.6)",
          }}
        />
        <Typography
          variant="h2"
          fontWeight={900}
          color="#ffffff"
          sx={{ textShadow: "0 4px 18px rgba(0,0,0,0.5)" }}
        >
          TỈ SỐ CHUNG KẾT
        </Typography>
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="center"
        spacing={4}
        width="100%"
        maxWidth={1180}
      >
        {finalists.map((team, idx) => {
          const teamColor = team.color || (idx === 0 ? "#2f846f" : "#1d4ed8");
          const textColor = getContrastColor(teamColor);
          const primaryScore = getPrimaryScore(team);
          const qScore = team.round3Scores?.[String(qIdx)] ?? 0;
          const isLeading =
            finalists.length > 1 &&
            primaryScore === maxScore &&
            finalists.some((other) => getPrimaryScore(other) < maxScore);

          return (
            <Stack
              key={team.name}
              direction="row"
              alignItems="center"
              spacing={4}
              flex={1}
            >
              <Paper
                elevation={12}
                sx={{
                  flex: 1,
                  minHeight: 340,
                  borderRadius: 6,
                  backgroundColor: teamColor,
                  backgroundImage:
                    "linear-gradient(160deg, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0.18) 100%)",
                  border: isLeading
                    ? "6px solid #fbbf24"
                    : "4px solid rgba(255,255,255,0.45)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  p: 4,
                  gap: 2,
                  position: "relative",
                  boxShadow: isLeading
                    ? "0 0 40px rgba(251, 191, 36, 0.55)"
                    : "0 18px 40px rgba(0,0,0,0.35)",
                  animation: "vsReveal 0.45s ease-out",
                  "@keyframes vsReveal": {
                    from: { opacity: 0, transform: "scale(0.92)" },
                    to: { opacity: 1, transform: "scale(1)" },
                  },
                }}
              >
                {isLeading && (
                  <Chip
                    icon={<EmojiEventsIcon sx={{ color: "#111827 !important" }} />}
                    label="ĐANG DẪN ĐẦU"
                    sx={{
                      position: "absolute",
                      top: -18,
                      bgcolor: "#fbbf24",
                      color: "#111827",
                      fontWeight: 900,
                      fontSize: "0.95rem",
                      px: 1,
                      boxShadow: 4,
                    }}
                  />
                )}

                <Typography
                  variant="h3"
                  fontWeight={900}
                  color={textColor}
                  textAlign="center"
                  sx={{ wordBreak: "break-word" }}
                >
                  {team.name}
                </Typography>

                <Box
                  sx={{
                    bgcolor:
                      textColor === "#FFFFFF"
                        ? "rgba(255,255,255,0.2)"
                        : "rgba(0,0,0,0.12)",
                    px: 6,
                    py: 2,
                    borderRadius: 4,
                    minWidth: 180,
                    textAlign: "center",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "5.2rem",
                      fontWeight: 900,
                      lineHeight: 1,
                      color: textColor,
                    }}
                  >
                    {primaryScore}
                  </Typography>
                  <Typography
                    variant="subtitle1"
                    fontWeight={800}
                    color={textColor}
                    sx={{ opacity: 0.85, mt: 0.5 }}
                  >
                    {scoreMode === "cumulative" ? "TỔNG ĐIỂM" : "ĐIỂM VÒNG 3"}
                  </Typography>
                </Box>

                <Chip
                  label={
                    qScore > 0
                      ? `Câu ${qIdx + 1}: +${qScore} điểm`
                      : qScore < 0
                        ? `Câu ${qIdx + 1}: ${qScore} điểm`
                        : `Câu ${qIdx + 1}: 0 điểm`
                  }
                  sx={{
                    bgcolor:
                      qScore > 0
                        ? "rgba(255,255,255,0.92)"
                        : "rgba(0,0,0,0.28)",
                    color: qScore > 0 ? "#15803d" : "#fff",
                    fontWeight: 900,
                    fontSize: "1.05rem",
                    height: 38,
                    px: 1.5,
                  }}
                />
              </Paper>

              {idx === 0 && finalists.length > 1 && (
                <Box
                  sx={{
                    width: 84,
                    height: 84,
                    borderRadius: "50%",
                    bgcolor: "#0f172a",
                    border: "4px solid #fbbf24",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    boxShadow: "0 0 28px rgba(251, 191, 36, 0.5)",
                  }}
                >
                  <Typography
                    variant="h4"
                    fontWeight={900}
                    color="#fbbf24"
                    sx={{ letterSpacing: 1 }}
                  >
                    VS
                  </Typography>
                </Box>
              )}
            </Stack>
          );
        })}
      </Stack>
    </Box>
  );
};
