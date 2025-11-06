export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { leagueId } = req.query;
  const year = new Date().getFullYear();

  if (!leagueId) {
    return res.status(400).json({ error: "Missing leagueId" });
  }

  try {
    const response = await fetch(
      `https://fantasy.espn.com/apis/v3/games/ffl/seasons/${year}/segments/0/leagues/${leagueId}?view=mMatchup&view=mTeam&view=mRoster`
    );

    if (!response.ok) throw new Error("League not found");

    const leagueData = await response.json();

    const teams = leagueData.teams.map(team => ({
      teamName: team.location + " " + team.nickname,
      owner: team.owner,
      record: `${team.record.overall.wins}-${team.record.overall.losses}`,
      pointsFor: team.pointsFor,
      pointsAgainst: team.pointsAgainst,
      roster: team.roster.entries.map(p => ({
        player: p.playerPoolEntry.player.fullName,
        position: p.playerPoolEntry.player.defaultPosition
      }))
    }));

    res.json({ leagueName: leagueData.settings.name, teams });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}