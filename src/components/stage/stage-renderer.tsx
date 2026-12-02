import { Contest, RoomPresence } from "@/types/contest";
import { Round1Question } from "@/components/contestant/round-1-question";
import { Round2Question } from "@/components/contestant/round-2-question";
import { Round3Question } from "@/components/contestant/round-3-question";
import { ScoreBoard } from "@/sections/contest/score-board";
import { Round2Scoreboard } from "@/sections/contest/round-2-score-board";
import { Round3Scoreboard } from "@/sections/contest/round-3-score-board";
import { FinalResultBoard } from "@/sections/contest/final-result-board";
import { Box, Chip, Paper, Stack, Typography } from "@mui/material";
import WifiIcon from "@mui/icons-material/Wifi";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";

type StageRendererProps = {
  contest: Contest;
  clockOffset: number;
  mode: "stage" | "contestant";
  teamName?: string | null;
  presence?: RoomPresence;
  isPreview?: boolean;
  onSubmitRound1?: (answerLabel: string) => void;
  onSelectRound2Star?: (starIdx: number | null) => void;
  onTimerTick?: (secondsLeft: number) => void;
};

/**
 * Single source of truth renderer for:
 *  1) Dedicated Fullscreen Stage Window (/stage & viewer mode)
 *  2) Scaled 16:9 Live Preview Monitor inside Admin Director Console
 *  3) Contestant Play Screen (/contestant/play)
 */
export const StageRenderer = ({
  contest,
  clockOffset,
  mode,
  teamName,
  presence,
  isPreview = false,
  onSubmitRound1,
  onSelectRound2Star,
  onTimerTick,
}: StageRendererProps) => {
  const overlay = contest.settings?.stageOverlay || "none";

  // Stage blackout mode (only affects stage view)
  if (mode === "stage" && overlay === "blackout") {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          bgcolor: "#000000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {isPreview && (
          <Typography color="rgba(255,255,255,0.45)" fontWeight={700}>
            MÀN HÌNH ĐANG TẮT ĐEN (BLACKOUT)
          </Typography>
        )}
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundImage:
          "linear-gradient(180deg, rgba(8, 25, 22, 0.25) 0%, rgba(8, 25, 22, 0.45) 100%), url('/assets/banner.png')",
        backgroundSize: "cover",
        backgroundPosition: "center 60%",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Standby branded overlay for stage safety */}
      {mode === "stage" && overlay === "standby" ? (
        <LobbyView
          contest={contest}
          mode="stage"
          presence={presence}
          subtitle="Chương trình sẽ tiếp tục trong giây lát..."
        />
      ) : !contest.isStarted || contest.currentState === "waiting" ? (
        <LobbyView
          contest={contest}
          mode={mode}
          teamName={teamName}
          presence={presence}
        />
      ) : contest.currentState === "final-result" ||
        contest.currentRound === 4 ? (
        <FinalResultBoard contest={contest} />
      ) : contest.currentState === "score-board" ? (
        contest.currentRound === 2 ? (
          <Round2Scoreboard contest={contest} />
        ) : contest.currentRound === 3 ? (
          <Round3Scoreboard contest={contest} />
        ) : (
          <ScoreBoard
            teams={contest.teams}
            title="BẢNG XẾP HẠNG VÒNG 1"
            subtitle={`Sau Câu ${contest.round1.currentQuestion + 1} / ${contest.round1.questions.length}`}
            questionIndex={contest.round1.currentQuestion}
            highlightTeam={mode === "contestant" ? teamName : null}
          />
        )
      ) : contest.currentRound === 1 ? (
        <Round1Question
          contest={contest}
          clockOffset={clockOffset}
          mode={mode}
          teamName={teamName}
          isPreview={isPreview}
          onSubmit={onSubmitRound1}
          onTimerTick={onTimerTick}
        />
      ) : contest.currentRound === 2 ? (
        <Round2Question
          contest={contest}
          clockOffset={clockOffset}
          mode={mode}
          teamName={teamName}
          isPreview={isPreview}
          onSelectStar={onSelectRound2Star}
          onTimerTick={onTimerTick}
        />
      ) : contest.currentRound === 3 ? (
        <Round3Question
          contest={contest}
          clockOffset={clockOffset}
          mode={mode}
          teamName={teamName}
          isPreview={isPreview}
          onTimerTick={onTimerTick}
        />
      ) : null}
    </Box>
  );
};

const LobbyView = ({
  contest,
  mode,
  teamName,
  presence,
  subtitle,
}: {
  contest: Contest;
  mode: "stage" | "contestant";
  teamName?: string | null;
  presence?: RoomPresence;
  subtitle?: string;
}) => {
  const onlineSet = new Set(presence?.teams || []);

  return (
    <Box
      sx={{
        height: "100%",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 4,
      }}
    >
      <Paper
        elevation={12}
        sx={{
          px: 6,
          py: 5,
          maxWidth: 780,
          width: "100%",
          borderRadius: 5,
          backdropFilter: "blur(12px)",
          backgroundColor: "rgba(255,255,255,0.93)",
          textAlign: "center",
          border: "3px solid rgba(47, 132, 111, 0.35)",
        }}
      >
        <Stack spacing={3} alignItems="center">
          <Chip
            icon={<EmojiEventsIcon sx={{ color: "#fff !important" }} />}
            label="ĐẤU TRƯỜNG NHI KHOA"
            sx={{
              bgcolor: "#2f846f",
              color: "#fff",
              fontWeight: 900,
              fontSize: "0.95rem",
              px: 1.5,
              height: 36,
            }}
          />

          <Typography variant="h3" fontWeight={900} color="#0f172a">
            {contest.name}
          </Typography>

          <Typography variant="h6" color="text.secondary" fontWeight={600}>
            {subtitle ||
              (mode === "contestant" && teamName
                ? `Xin chào đội "${teamName}"! Vui lòng giữ màn hình — cuộc thi sắp bắt đầu.`
                : "Chào mừng các đội thi và khán giả! Cuộc thi sắp bắt đầu.")}
          </Typography>

          {contest.teams.length > 0 && (
            <Stack
              direction="row"
              spacing={1.5}
              flexWrap="wrap"
              justifyContent="center"
              useFlexGap
              pt={1}
            >
              {contest.teams.map((team) => {
                const isOnline = onlineSet.has(team.name);
                return (
                  <Chip
                    key={team.name}
                    icon={
                      <WifiIcon
                        sx={{
                          color: isOnline
                            ? "#16a34a !important"
                            : "#94a3b8 !important",
                          fontSize: 18,
                        }}
                      />
                    }
                    label={team.name}
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      height: 38,
                      px: 1,
                      bgcolor: isOnline
                        ? "rgba(22, 163, 74, 0.1)"
                        : "rgba(15, 23, 42, 0.05)",
                      border: `2px solid ${team.color || "#2f846f"}`,
                    }}
                  />
                );
              })}
            </Stack>
          )}
        </Stack>
      </Paper>
    </Box>
  );
};
