package router

import (
	"drill-platform/internal/api/handler/auth"
	"drill-platform/internal/api/handler/dashboard"
	"drill-platform/internal/api/handler/display"
	"drill-platform/internal/api/handler/drill"
	"drill-platform/internal/api/handler/flowcommand"
	"drill-platform/internal/api/handler/health"
	"drill-platform/internal/api/handler/notification"
	"drill-platform/internal/api/handler/report"
	"drill-platform/internal/api/handler/task"
	"drill-platform/internal/api/handler/template"
	"drill-platform/internal/api/middleware"
	"drill-platform/internal/infrastructure/websocket"
	"drill-platform/internal/pkg/loginlog"
	"drill-platform/internal/service"

	"github.com/gin-gonic/gin"
)

func SetupRouter(services *service.Services, wsManager *websocket.Manager, jwtSecret string, loginLogger *loginlog.Logger, healthHandler *health.Handler) *gin.Engine {
	r := gin.Default()

	r.Use(gin.Recovery())
	r.Use(corsMiddleware())

	authHandler := auth.NewHandler(services.AuthService, loginLogger)
	templateHandler := template.NewHandler(services.TemplateService, services.AuthService)
	drillHandler := drill.NewHandlerWithCommands(services.DrillService, services.AuthService, services.FlowCommandService)
	taskHandler := task.NewHandlerWithCommands(services.TaskService, services.FlowCommandService)
	displayHandler := display.NewHandler(services.DisplayService)
	reportHandler := report.NewHandler(services.ReportService)
	notificationHandler := notification.NewHandler(services.NotificationService)
	flowCommandHandler := flowcommand.NewHandler(services.FlowCommandService)
	dashboardHandler := dashboard.NewHandler(services.DashboardService)

	jwtAuth := middleware.JWTAuth(middleware.JWTConfig{Secret: jwtSecret})

	v1 := r.Group("/api/v1")
	{
		v1.POST("/auth/login", authHandler.Login)
		v1.GET("/auth/cas", authHandler.CASLogin)
		v1.GET("/auth/cas/callback", authHandler.CASCallback)
		v1.GET("/auth/dev-users", authHandler.ListUsers)
		v1.Use(jwtAuth)
		v1.POST("/auth/heartbeat", dashboardHandler.Heartbeat)
		v1.Use(middleware.RecordPresence(services.DashboardService))
		{
			v1.GET("/auth/me", authHandler.GetCurrentUser)
			v1.GET("/dashboard/team", dashboardHandler.Team)
			v1.GET("/dashboard/my-templates", dashboardHandler.MyTemplates)
			v1.GET("/dashboard/step-duration", dashboardHandler.StepDuration)
			v1.GET("/flow-commands/:id", flowCommandHandler.Get)

			v1.GET("/users", authHandler.ListUsers)
			v1.GET("/departments", authHandler.GetDepartments)
			v1.GET("/users/:id", authHandler.GetUser)
			v1.GET("/system/health", middleware.RequireAdmin(), healthHandler.SystemHealth)
			v1.POST("/users", middleware.RequireAdmin(), authHandler.CreateUser)
			v1.PUT("/users/:id", middleware.RequireAdmin(), authHandler.UpdateUser)
			v1.POST("/users/:id/reset-password", middleware.RequireAdmin(), authHandler.ResetPassword)
			v1.DELETE("/users/:id", middleware.RequireAdmin(), authHandler.DeleteUser)

			v1.GET("/templates", templateHandler.List)
			v1.GET("/templates/:id", templateHandler.GetDetail)
			v1.POST("/templates", middleware.RequireDirectorOrAbove(), templateHandler.Create)
			v1.PUT("/templates/:id", middleware.RequireDirectorOrAbove(), templateHandler.Update)
			v1.DELETE("/templates/:id", middleware.RequireDirectorOrAbove(), templateHandler.Delete)
			v1.POST("/templates/:id/clone", middleware.RequireDirectorOrAbove(), templateHandler.Clone)
			v1.POST("/templates/:id/toggle-status", middleware.RequireDirectorOrAbove(), templateHandler.ToggleStatus)
			v1.PUT("/templates/:id/steps", middleware.RequireDirectorOrAbove(), templateHandler.UpdateSteps)
			v1.PUT("/templates/:id/steps/:step_id", middleware.RequireDirectorOrAbove(), templateHandler.UpdateStepSingle)
			v1.GET("/template-categories", templateHandler.GetCategories)
			v1.POST("/template-categories", middleware.RequireDirectorOrAbove(), templateHandler.SaveCategories)

			v1.GET("/drills", drillHandler.List)
			v1.GET("/drills/:id", drillHandler.GetDetail)
			v1.GET("/drills/:id/steps", drillHandler.GetSteps)
			v1.GET("/drills/:id/logs", drillHandler.GetLogs)
			v1.POST("/drills", middleware.RequireDirectorOrAbove(), drillHandler.Create)
			v1.POST("/drills/:id/start", middleware.RequireDirectorOrAbove(), drillHandler.Start)
			v1.POST("/drills/:id/pause", middleware.RequireDirectorOrAbove(), drillHandler.Pause)
			v1.POST("/drills/:id/resume", middleware.RequireDirectorOrAbove(), drillHandler.Resume)
			v1.POST("/drills/:id/terminate", middleware.RequireDirectorOrAbove(), drillHandler.Terminate)
			v1.DELETE("/drills/:id", middleware.RequireDirectorOrAbove(), drillHandler.Delete)
			v1.POST("/drills/:id/steps/complete", middleware.RequireDirectorOrAbove(), drillHandler.CompleteStep)
			v1.POST("/drills/:id/steps/skip", middleware.RequireDirectorOrAbove(), drillHandler.SkipStep)
			v1.POST("/drills/:id/steps/start", middleware.RequireDirectorOrAbove(), drillHandler.StartStep)
			v1.POST("/drills/:id/steps/force-complete", middleware.RequireDirectorOrAbove(), drillHandler.ForceCompleteStep)
			v1.POST("/drills/:id/steps/resume-task", middleware.RequireDirectorOrAbove(), drillHandler.ResumeTask)
			v1.POST("/drills/:id/steps/assign", middleware.RequireDirectorOrAbove(), drillHandler.AssignStep)
			v1.PUT("/drills/:id/steps/info", middleware.RequireDirectorOrAbove(), drillHandler.UpdateStepInfo)
			v1.PUT("/drills/:id/start-time", middleware.RequireDirectorOrAbove(), drillHandler.UpdateStartTime)
			v1.PUT("/drills/:id/broadcast", middleware.RequireDirectorOrAbove(), drillHandler.UpdateBroadcast)

			v1.GET("/tasks/my", taskHandler.GetMyTasks)
			v1.GET("/tasks/:stepId", taskHandler.GetDetail)
			v1.POST("/tasks/:stepId/start", taskHandler.StartStep)
			v1.POST("/tasks/:stepId/complete", taskHandler.CompleteStep)
			v1.POST("/tasks/:stepId/issue", taskHandler.ReportIssue)

			v1.GET("/display/:drillId", displayHandler.GetDrillData)

			v1.GET("/drills/:id/report", reportHandler.GetReport)
			v1.POST("/drills/:id/report/export", reportHandler.ExportPDF)

			v1.GET("/notifications", notificationHandler.List)
			v1.POST("/notifications/:id/read", notificationHandler.MarkAsRead)
			v1.POST("/notifications/read-all", notificationHandler.MarkAllAsRead)
			v1.DELETE("/notifications/:id", notificationHandler.Delete)
		}
	}

	ws := r.Group("/ws")
	ws.Use(jwtAuth)
	{
		ws.GET("/display/:drillId", wsManager.HandleDisplay)
		ws.GET("/tasks", wsManager.HandleTasks)
		ws.GET("/control/:drillId", wsManager.HandleControl)
	}

	// /live is the cheap liveness probe; /health is a backward-compatible
	// alias for /live. /ready pings dependencies and reports worker status.
	r.GET("/live", healthHandler.Live)
	r.GET("/ready", healthHandler.Ready)
	r.GET("/health", healthHandler.Live)

	return r
}

func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")
		// 允许同源请求和常见开发来源
		allowedOrigins := []string{
			"http://localhost:5173",
			"http://localhost:8080",
			"https://localhost:5173",
			"https://localhost:8080",
			"http://127.0.0.1:5173",
			"http://127.0.0.1:8080",
		}
		// 同源请求：Origin 与 Host 匹配
		if origin == "" || origin == "http://"+c.Request.Host || origin == "https://"+c.Request.Host {
			c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
		} else {
			for _, allowed := range allowedOrigins {
				if origin == allowed {
					c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
					break
				}
			}
		}
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	}
}
