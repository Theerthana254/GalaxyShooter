export class ScoreSystem {
  public totalScore = 0;
  public levelScore = 0;
  public totalEnemiesDestroyed = 0;
  public levelEnemiesDestroyed = 0;

  public resetGame(): void {
    this.totalScore = 0;
    this.levelScore = 0;
    this.totalEnemiesDestroyed = 0;
    this.levelEnemiesDestroyed = 0;
  }

  public startNewLevel(): void {
    this.levelScore = 0;
    this.levelEnemiesDestroyed = 0;
  }

  public addEnemyKill(points: number): void {
    this.totalScore += points;
    this.levelScore += points;
    this.totalEnemiesDestroyed += 1;
    this.levelEnemiesDestroyed += 1;
  }

  public addBonusPoints(points: number): void {
    this.totalScore += points;
    this.levelScore += points;
  }
}
