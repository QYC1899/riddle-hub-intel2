import { Layout } from '../components/Layout';
import { TimezoneClock } from '../components/TimezoneClock';
import { StatisticsCard } from '../components/dashboard/StatisticsCard';
import { CategoryChart } from '../components/dashboard/CategoryChart';
import { GrowthChart } from '../components/dashboard/GrowthChart';
import { DifficultyChart } from '../components/dashboard/DifficultyChart';
import { DatabaseHealth } from '../components/dashboard/DatabaseHealth';
import { ScraperMonitor } from '../components/dashboard/ScraperMonitor';
import { statisticsData } from '../data/statistics';
import { BookOpen, Layers, Tag, Database, HardDrive, Activity } from 'lucide-react';

export function DashboardPage() {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              数据统计仪表板
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              实时监控谜题数据库状态和爬虫进度
            </p>
          </div>
          <TimezoneClock />
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          <StatisticsCard
            title="谜题总数"
            value={statisticsData.totalRiddles}
            icon={BookOpen}
            color="text-blue-600 bg-blue-100 dark:bg-blue-900/30"
            growth={statisticsData.kpiGrowth.totalRiddles}
            delay={0}
          />
          <StatisticsCard
            title="题库数量"
            value={statisticsData.totalPacks}
            icon={Layers}
            color="text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30"
            growth={statisticsData.kpiGrowth.totalPacks}
            delay={0.1}
          />
          <StatisticsCard
            title="分类数量"
            value={statisticsData.categoryCount}
            icon={Tag}
            color="text-purple-600 bg-purple-100 dark:bg-purple-900/30"
            growth={statisticsData.kpiGrowth.categories}
            delay={0.2}
          />
          <StatisticsCard
            title="数据来源"
            value={statisticsData.sourceCount}
            icon={Database}
            color="text-orange-600 bg-orange-100 dark:bg-orange-900/30"
            growth={statisticsData.kpiGrowth.sources}
            delay={0.3}
          />
          <StatisticsCard
            title="数据库大小"
            value={statisticsData.databaseSize}
            icon={HardDrive}
            color="text-cyan-600 bg-cyan-100 dark:bg-cyan-900/30"
            growth={statisticsData.kpiGrowth.databaseSize}
            suffix=" MB"
            delay={0.4}
          />
          <StatisticsCard
            title="健康评分"
            value={statisticsData.databaseHealth.healthScore}
            icon={Activity}
            color="text-green-600 bg-green-100 dark:bg-green-900/30"
            suffix="%"
            delay={0.5}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <CategoryChart data={statisticsData.categoryDistribution} title="题库系列分布" />
          <DifficultyChart data={statisticsData.difficulty} title="题库系列对比" />
        </div>

        {/* Growth Chart */}
        <div className="mb-8">
          <GrowthChart data={statisticsData.growth} />
        </div>

        {/* Health and Scraper */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DatabaseHealth
            healthScore={statisticsData.databaseHealth.healthScore}
            metrics={statisticsData.databaseHealth}
          />
          <ScraperMonitor
            pagesCrawled={statisticsData.scraper.pagesCrawled}
            successful={statisticsData.scraper.successful}
            failed={statisticsData.scraper.failed}
            progress={statisticsData.scraper.progress}
            logs={statisticsData.scraper.logs}
          />
        </div>
      </div>
    </Layout>
  );
}
