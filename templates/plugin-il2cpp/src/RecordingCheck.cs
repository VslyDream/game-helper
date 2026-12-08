using System.Text.Json.Nodes;

namespace GameHelper;

/// <summary>
/// CORE-23: готовность к записи — музыка выключена, интерфейс на английском.
/// state.recordingCheck = {music, language, languageName, note?}; команды recording.music.off и recording.language.english
/// (contracts/adapter.md). Пока ReadMusic/ReadLanguage возвращают null, панель не предупреждает, а кнопки недоступны.
/// </summary>
public static class RecordingCheck
{
    const string NotReady = "Ещё не сделано в адаптере";

    public static void Register()
    {
        Api.Register("recording.music.off", _ =>
        {
            MusicOff();
            return new JsonObject { ["message"] = "Музыка выключена" };
        }, unavailable: () => ReadMusic() == null ? NotReady : null,
        info: new CommandInfo("Отключить музыку", "выключи музыку", "убери музыку"));

        Api.Register("recording.language.english", _ =>
        {
            LanguageEnglish();
            return new JsonObject { ["message"] = "Интерфейс переключён на английский" };
        }, unavailable: () => ReadLanguage() == null ? NotReady : null,
        info: new CommandInfo("Переключить на английский", "английский язык", "язык на английский"));
    }

    /// <summary>Главный поток. null-поля сайт считает неизвестными.</summary>
    public static JsonObject Build() => new()
    {
        ["music"] = ReadMusic(),
        ["language"] = ReadLanguage(),
        ["languageName"] = ReadLanguageName(),
        ["note"] = null, // например «Язык сменится после перезапуска игры», если игра так устроена
    };

    // ЗАПОЛНИТЬ под игру по docs/05_systems.md. Читать и менять настройки штатным путём игры —
    // так же, как ползунок «Музыка» и список «Язык» в её меню, — и сохранять, чтобы держалось после перезапуска.
    // Глушить только музыку: звуки мира и интерфейса остаются.

    /// <summary>true — музыка слышна (громкость больше нуля и не заглушена), false — выключена, null — не прочитано.</summary>
    static bool? ReadMusic() => null;

    /// <summary>Код языка интерфейса: "en", "en-US", "ru"…; null — не прочитано.</summary>
    static string ReadLanguage() => null;

    /// <summary>Как язык подписан в игре, например «Русский».</summary>
    static string ReadLanguageName() => null;

    static void MusicOff() => throw new GameException(NotReady);

    static void LanguageEnglish() => throw new GameException(NotReady);
}
