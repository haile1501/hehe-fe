import { Contest } from "@/types/contest";
import { getContrastColor } from "@/utils/contest-steps";
import { Box, Typography, Stack, Paper, Chip } from "@mui/material";

type Round2ScoreboardProps = {
  contest: Contest;
};

export const Round2Scoreboard = ({ contest }: Round2ScoreboardProps) => {
  const sortedTeams = [...(contest.teams || [])]
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 4);

  const getStarColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "#FFD700";
      case 2:
        return "#C0C0C0";
      default:
        return "#CD7F32";
    }
  };

  return (
    <Box
      sx={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        pt: 4,
        pb: 4,
        px: 4,
        boxSizing: "border-box",
      }}
    >
      <Stack alignItems="center" spacing={1}>
        <Typography
          variant="h2"
          fontWeight={900}
          color="#fff"
          sx={{ textShadow: "0 4px 16px rgba(0,0,0,0.45)" }}
        >
          BẢNG XẾP HẠNG VÒNG 2
        </Typography>
        <Chip
          label="TOP 2 ĐỘI XUẤT SẮC BƯỚC VÀO VÒNG CHUNG KẾT"
          sx={{
            bgcolor: "rgba(15, 23, 42, 0.82)",
            color: "#fbbf24",
            fontWeight: 800,
            fontSize: "1rem",
            px: 2,
          }}
        />
      </Stack>

      <Stack
        direction="row"
        alignItems="flex-end"
        justifyContent="center"
        spacing={3.5}
        sx={{ width: "95%", maxWidth: 1200, flex: 1, pt: 2 }}
      >
        {sortedTeams[2] && (
          <PodiumColumn
            team={sortedTeams[2]}
            rank={3}
            height={220}
            starColor={getStarColor(3)}
            advances={Boolean(sortedTeams[2].isRound3Finalist)}
          />
        )}

        {sortedTeams[0] && (
          <PodiumColumn
            team={sortedTeams[0]}
            rank={1}
            height={380}
            starColor={getStarColor(1)}
            advances={sortedTeams[0].isRound3Finalist ?? true}
          />
        )}

        {sortedTeams[1] && (
          <PodiumColumn
            team={sortedTeams[1]}
            rank={2}
            height={300}
            starColor={getStarColor(2)}
            advances={sortedTeams[1].isRound3Finalist ?? true}
          />
        )}

        {sortedTeams[3] && (
          <PodiumColumn
            team={sortedTeams[3]}
            rank={4}
            height={190}
            starColor={getStarColor(4)}
            advances={Boolean(sortedTeams[3].isRound3Finalist)}
          />
        )}
      </Stack>
    </Box>
  );
};

const PodiumColumn = ({
  team,
  rank,
  height,
  starColor,
  advances,
}: {
  team: Contest["teams"][number];
  rank: number;
  height: number;
  starColor: string;
  advances: boolean;
}) => {
  const teamColor = team.color || "#2f846f";
  const textColor = getContrastColor(teamColor);

  return (
    <Box
      sx={{
        flex: 1,
        maxWidth: 280,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        animation: "fadeInUp 0.7s ease-out",
        "@keyframes fadeInUp": {
          from: { opacity: 0, transform: "translateY(40px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      <Box
        sx={{
          position: "relative",
          width: 105,
          height: 105,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: -2,
          zIndex: 2,
          filter: "drop-shadow(0px 0px 18px rgba(255, 255, 255, 0.55))",
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: "100%",
            bgcolor: starColor,
            clipPath:
              "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
          }}
        />
        <Typography
          variant="h3"
          sx={{
            position: "absolute",
            fontWeight: 900,
            color: "#FFF",
            textShadow: "2px 2px 8px rgba(0,0,0,0.5)",
          }}
        >
          {rank}
        </Typography>
      </Box>

      <Paper
        elevation={0}
        sx={{
          width: "100%",
          height,
          backgroundColor: teamColor,
          borderRadius: "24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          px: 2,
          pt: 4,
          textAlign: "center",
          boxShadow: "0px 15px 35px rgba(0,0,0,0.3)",
          border: advances ? "4px solid #fbbf24" : "none",
          backgroundImage:
            "linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0.12) 100%)",
        }}
      >
        {advances && (
          <Chip
            label="VÀO CHUNG KẾT"
            size="small"
            sx={{
              bgcolor: "#fbbf24",
              color: "#111827",
              fontWeight: 900,
              mb: 1.5,
              fontSize: "0.75rem",
            }}
          />
        )}

        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            color: textColor,
            mb: 1.5,
            wordBreak: "break-word",
            lineHeight: 1.2,
          }}
        >
          {team.name}
        </Typography>

        <Box
          sx={{
            bgcolor:
              textColor === "#FFFFFF"
                ? "rgba(255, 255, 255, 0.2)"
                : "rgba(0, 0, 0, 0.1)",
            px: 3,
            py: 0.75,
            borderRadius: "16px",
          }}
        >
          <Typography
            variant="h3"
            sx={{ fontWeight: 900, color: textColor }}
          >
            {team.totalScore}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};
