namespace MiniCMS.Domain.Enums;

public enum SubmissionVerdict
{
    Pending,
    Accepted,
    WrongAnswer,
    TimeLimitExceeded,
    MemoryLimitExceeded,
    RuntimeError,
    CompilationError
}
