import { Team } from "@/types/contest";
import { getContrastColor } from "@/utils/contest-steps";
import { useMemo } from "react";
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

type ScoreBoardProps = {
  teams: Team[];
  title?: string;
  subtitle?: string;
  questionIndex?: number;
  highlightTeam?: string | null;
};

export const ScoreBoard = ({
  teams,
  title = "BẢNG XẾP HẠNG",
  subtitle,
  questionIndex,
  highlightTeam,
}: ScoreBoardProps) => {
  const sortedTeams = useMemo(() => {
    return [...teams].sort((a, b) => b.totalScore - a.totalScore);
  }, [teams]);

  return (
    <Box
      height="100%"
      width="100%"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      px={4}
      py={3}
      boxSizing="border-box"
    >
      <Stack alignItems="center" mb={2.5} spacing={0.5}>
        <Typography
          variant="h2"
          align="center"
          fontWeight={900}
          color="#ffffff"
          sx={{ textShadow: "0 4px 16px rgba(0,0,0,0.45)" }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Chip
            label={subtitle}
            sx={{
              bgcolor: "rgba(15, 23, 42, 0.78)",
              color: "#fbbf24",
              fontWeight: 800,
              fontSize: "1rem",
              px: 1.5,
            }}
          />
        )}
      </Stack>

      <TableContainer
        component={Paper}
        elevation={10}
        sx={{
          maxWidth: 1040,
          width: "100%",
          borderRadius: 4,
          overflow: "hidden",
          maxHeight: "72vh",
        }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell
                align="center"
                sx={{ fontSize: 22, fontWeight: 800, bgcolor: "#0f172a", color: "#fff" }}
                width="16%"
              >
                Hạng
              </TableCell>
              <TableCell
                sx={{ fontSize: 22, fontWeight: 800, bgcolor: "#0f172a", color: "#fff" }}
              >
                Đội thi
              </TableCell>
              {questionIndex !== undefined && questionIndex >= 0 && (
                <TableCell
                  align="center"
                  sx={{ fontSize: 20, fontWeight: 800, bgcolor: "#0f172a", color: "#fff" }}
                  width="20%"
                >
                  Câu {questionIndex + 1}
                </TableCell>
              )}
              <TableCell
                align="center"
                sx={{ fontSize: 22, fontWeight: 800, bgcolor: "#0f172a", color: "#fff" }}
                width="20%"
              >
                Tổng điểm
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {sortedTeams.map((team, index) => {
              const rowColor = team.color || "#2f846f";
              const textColor = getContrastColor(rowColor);
              const qDelta =
                questionIndex !== undefined && questionIndex >= 0
                  ? team.round1Scores?.[String(questionIndex)] ?? 0
                  : null;
              const isMine = highlightTeam === team.name;

              return (
                <TableRow
                  key={team.name}
                  sx={{
                    backgroundColor: rowColor,
                    height: 74,
                    outline: isMine ? "4px solid #fbbf24" : "none",
                    outlineOffset: -4,
                    transition: "transform 0.25s ease",
                  }}
                >
                  <TableCell
                    align="center"
                    sx={{ fontSize: 24, fontWeight: 900, color: textColor }}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="center"
                      spacing={0.8}
                    >
                      {index === 0 && (
                        <EmojiEventsIcon sx={{ fontSize: 32, color: "#fbbf24" }} />
                      )}
                      <span>#{index + 1}</span>
                    </Stack>
                  </TableCell>

                  <TableCell
                    sx={{ fontSize: 24, fontWeight: 800, color: textColor }}
                  >
                    {team.name}
                    {isMine && " (Bạn)"}
                  </TableCell>

                  {qDelta !== null && (
                    <TableCell align="center">
                      <Chip
                        label={qDelta > 0 ? `+${qDelta}` : "0"}
                        sx={{
                          bgcolor:
                            qDelta > 0
                              ? "rgba(255,255,255,0.9)"
                              : "rgba(0,0,0,0.2)",
                          color: qDelta > 0 ? "#15803d" : textColor,
                          fontWeight: 900,
                          fontSize: "1.05rem",
                          minWidth: 64,
                        }}
                      />
                    </TableCell>
                  )}

                  <TableCell
                    align="center"
                    sx={{ fontSize: 32, fontWeight: 900, color: textColor }}
                  >
                    {team.totalScore}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
