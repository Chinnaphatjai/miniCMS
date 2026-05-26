using System.Diagnostics;
using System.Text;
using MiniCMS.Domain.Enums;

namespace MiniCMS.Infrastructure.Judge
{
    public class JudgeTestCaseResult
    {
        public SubmissionVerdict Verdict { get; set; }
        public int ExecutionTimeMs { get; set; }
        public int MemoryUsedKb { get; set; }
        public string Error { get; set; } = string.Empty;
    }

    public class DockerJudgeRunner
    {
        private readonly string _uploadsDir;

        public DockerJudgeRunner()
        {
            _uploadsDir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "uploads");
        }

        private string GetHostPath(string localPath)
        {
            var hostUploads = Environment.GetEnvironmentVariable("HOST_UPLOADS_PATH");
            if (string.IsNullOrEmpty(hostUploads))
            {
                return localPath;
            }

            if (localPath.StartsWith(_uploadsDir, StringComparison.OrdinalIgnoreCase))
            {
                var relative = localPath[_uploadsDir.Length..].TrimStart(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
                return Path.Combine(hostUploads, relative).Replace('\\', '/');
            }

            return localPath;
        }

        public async Task<(bool Compiled, string CompilerOutput)> CompileAsync(Guid submissionId, ProgrammingLanguage language, string sourceCode)
        {
            var tempDir = Path.Combine(_uploadsDir, "temp", submissionId.ToString());
            if (!Directory.Exists(tempDir))
            {
                Directory.CreateDirectory(tempDir);
            }

            var fileName = GetFileName(language);
            var filePath = Path.Combine(tempDir, fileName);
            await File.WriteAllTextAsync(filePath, sourceCode, Encoding.UTF8);

            if (!NeedsCompilation(language))
            {
                return (true, string.Empty);
            }

            var image = GetDockerImage(language);
            var compileCmd = GetCompileCommand(language);
            var hostTempDir = GetHostPath(tempDir);

            // Run compiler docker run
            var args = $"run --rm -v \"{hostTempDir}:/src\" {image} sh -c \"{compileCmd}\"";
            var (exitCode, stdout, stderr, _) = await RunProcessAsync("docker", args, null, 15000);

            if (exitCode != 0)
            {
                var errors = string.IsNullOrEmpty(stderr) ? stdout : stderr;
                return (false, errors);
            }

            return (true, string.Empty);
        }

        public async Task<JudgeTestCaseResult> RunTestCaseAsync(
            Guid submissionId,
            ProgrammingLanguage language,
            string inputPath,
            string outputPath,
            int timeLimitMs,
            int memoryLimitKb)
        {
            var tempDir = Path.Combine(_uploadsDir, "temp", submissionId.ToString());
            var hostTempDir = GetHostPath(tempDir);
            var image = GetDockerImage(language);
            var runCmd = GetRunCommand(language);

            var absInputPath = Path.Combine(_uploadsDir, inputPath);
            var absOutputPath = Path.Combine(_uploadsDir, outputPath);

            var inputContent = File.Exists(absInputPath) ? await File.ReadAllTextAsync(absInputPath) : string.Empty;
            var expectedOutput = File.Exists(absOutputPath) ? await File.ReadAllTextAsync(absOutputPath) : string.Empty;

            var memoryLimitMb = Math.Max(4, memoryLimitKb / 1024); // Minimum 4MB for Docker container to boot

            // docker run with time, memory, cpu, and network isolation limits
            var args = $"run --rm -i --net none --cpus=1 -m {memoryLimitMb}m -v \"{hostTempDir}:/src\" {image} sh -c \"{runCmd}\"";

            // Add extra time buffer to timeLimitMs for Docker container startup overhead
            var timeoutMs = timeLimitMs + 5000;

            var (exitCode, stdout, stderr, elapsedMs) = await RunProcessAsync("docker", args, inputContent, timeoutMs);

            var result = new JudgeTestCaseResult
            {
                ExecutionTimeMs = Math.Min(timeLimitMs, (int)elapsedMs),
                MemoryUsedKb = memoryLimitKb // Assume max if succeeded or OOM
            };

            if (elapsedMs >= timeoutMs || exitCode == 124) // 124 is standard timeout code
            {
                result.Verdict = SubmissionVerdict.TimeLimitExceeded;
                result.Error = "Time Limit Exceeded";
                return result;
            }

            if (exitCode == 137) // Killed by OOM
            {
                result.Verdict = SubmissionVerdict.MemoryLimitExceeded;
                result.Error = "Memory Limit Exceeded";
                return result;
            }

            if (exitCode != 0)
            {
                result.Verdict = SubmissionVerdict.RuntimeError;
                result.Error = string.IsNullOrEmpty(stderr) ? $"Exit Code {exitCode}" : stderr;
                return result;
            }

            // Compare outputs (trimmed)
            if (CompareOutputs(stdout, expectedOutput))
            {
                result.Verdict = SubmissionVerdict.Accepted;
            }
            else
            {
                result.Verdict = SubmissionVerdict.WrongAnswer;
                result.Error = "Wrong Answer";
            }

            return result;
        }

        public void Cleanup(Guid submissionId)
        {
            var tempDir = Path.Combine(_uploadsDir, "temp", submissionId.ToString());
            if (Directory.Exists(tempDir))
            {
                try
                {
                    Directory.Delete(tempDir, true);
                }
                catch
                {
                    // Ignore cleanup failures
                }
            }
        }

        private static string GetFileName(ProgrammingLanguage language) => language switch
        {
            ProgrammingLanguage.C => "main.c",
            ProgrammingLanguage.CPP => "main.cpp",
            ProgrammingLanguage.Python => "main.py",
            ProgrammingLanguage.Java => "Main.java",
            ProgrammingLanguage.CSharp => "main.cs",
            _ => "main.txt"
        };

        private static bool NeedsCompilation(ProgrammingLanguage language) => language switch
        {
            ProgrammingLanguage.C => true,
            ProgrammingLanguage.CPP => true,
            ProgrammingLanguage.Java => true,
            ProgrammingLanguage.CSharp => true,
            ProgrammingLanguage.Python => false,
            _ => false
        };

        private static string GetDockerImage(ProgrammingLanguage language) => language switch
        {
            ProgrammingLanguage.C => "gcc:12-bookworm",
            ProgrammingLanguage.CPP => "gcc:12-bookworm",
            ProgrammingLanguage.Python => "python:3.12-slim",
            ProgrammingLanguage.Java => "openjdk:21-slim",
            ProgrammingLanguage.CSharp => "mcr.microsoft.com/dotnet/sdk:8.0",
            _ => "ubuntu:latest"
        };

        private static string GetCompileCommand(ProgrammingLanguage language) => language switch
        {
            ProgrammingLanguage.C => "gcc -O2 -o /src/a.out /src/main.c",
            ProgrammingLanguage.CPP => "g++ -O2 -o /src/a.out /src/main.cpp",
            ProgrammingLanguage.Java => "javac -d /src /src/Main.java",
            ProgrammingLanguage.CSharp => "dotnet new console -o /src/app --force && cp /src/main.cs /src/app/Program.cs && dotnet build -c Release -o /src/build /src/app",
            _ => ""
        };

        private static string GetRunCommand(ProgrammingLanguage language) => language switch
        {
            ProgrammingLanguage.C => "/src/a.out",
            ProgrammingLanguage.CPP => "/src/a.out",
            ProgrammingLanguage.Python => "python3 /src/main.py",
            ProgrammingLanguage.Java => "java -cp /src Main",
            ProgrammingLanguage.CSharp => "dotnet /src/build/app.dll",
            _ => ""
        };

        private static bool CompareOutputs(string actual, string expected)
        {
            var actualLines = actual.Split(new[] { "\r\n", "\r", "\n" }, StringSplitOptions.None)
                                    .Select(l => l.TrimEnd())
                                    .Where(l => !string.IsNullOrEmpty(l))
                                    .ToList();

            var expectedLines = expected.Split(new[] { "\r\n", "\r", "\n" }, StringSplitOptions.None)
                                        .Select(l => l.TrimEnd())
                                        .Where(l => !string.IsNullOrEmpty(l))
                                        .ToList();

            if (actualLines.Count != expectedLines.Count)
            {
                return false;
            }

            for (int i = 0; i < actualLines.Count; i++)
            {
                if (actualLines[i] != expectedLines[i])
                {
                    return false;
                }
            }

            return true;
        }

        private static async Task<(int ExitCode, string StdOut, string StdErr, double ElapsedMs)> RunProcessAsync(
            string command,
            string arguments,
            string? stdinContent,
            int timeoutMs)
        {
            using var process = new Process();
            process.StartInfo.FileName = command;
            process.StartInfo.Arguments = arguments;
            process.StartInfo.UseShellExecute = false;
            process.StartInfo.RedirectStandardInput = true;
            process.StartInfo.RedirectStandardOutput = true;
            process.StartInfo.RedirectStandardError = true;
            process.StartInfo.CreateNoWindow = true;

            var stdoutBuilder = new StringBuilder();
            var stderrBuilder = new StringBuilder();

            process.OutputDataReceived += (s, e) => { if (e.Data != null) stdoutBuilder.AppendLine(e.Data); };
            process.ErrorDataReceived += (s, e) => { if (e.Data != null) stderrBuilder.AppendLine(e.Data); };

            var stopwatch = Stopwatch.StartNew();
            process.Start();

            process.BeginOutputReadLine();
            process.BeginErrorReadLine();

            if (!string.IsNullOrEmpty(stdinContent))
            {
                await process.StandardInput.WriteAsync(stdinContent);
                await process.StandardInput.FlushAsync();
                process.StandardInput.Close();
            }

            var completed = process.WaitForExit(timeoutMs);
            stopwatch.Stop();

            if (!completed)
            {
                try
                {
                    process.Kill(true);
                }
                catch
                {
                    // Ignore process kill errors
                }

                return (124, string.Empty, "Execution timed out.", stopwatch.Elapsed.TotalMilliseconds);
            }

            return (process.ExitCode, stdoutBuilder.ToString().Trim(), stderrBuilder.ToString().Trim(), stopwatch.Elapsed.TotalMilliseconds);
        }
    }
}
