# Workspace Migration Report — Stage 0.1A

**Timestamp:** 2026-12-29T19:51:35+0500  
**Статус:** PASS

## Пути

| Роль | Путь | realpath |
|---|---|---|
| Исходный Cursor workspace | `/Users/a/Desktop/Projects/CleanFlow v1.0` | `/Users/a/Desktop/Projects/CleanFlow v1.0` |
| Каноническая директория | `~/Developer/Projects/CleanFlow/` | `/Users/a/Developer/Projects/CleanFlow` |

Исходный каталог **не удалялся**.

## Целевой каталог до копирования

- Существовал, создан 2026-12-29 19:13 как пустой каталог проверки записи Stage 0.
- `find` показал только сам каталог.
- Чужих файлов не было.
- Конфликтов имён не было.
- Автоматическое объединение не выполнялось.

## Копирование

Скопированы 10 файлов `docs/*.md` Stage 0.

Резервная копия исходных документов:

`audit/stage_0_1/evidence/source_backup_desktop/docs/`

Manifest до копирования: `audit/stage_0_1/evidence/sha256_source_before_copy.txt`  
Manifest после копирования: `audit/stage_0_1/evidence/sha256_canonical_after_copy.txt`

Результат сравнения:

- source_count = 10
- dest_count = 10
- names_equal = true
- content_mismatches = 0
- Desktop docs still present = 10

## iCloud и symlink

- Canonical path не symlink.
- Canonical realpath не лежит внутри `/Users/a/Desktop` и не содержит `Mobile Documents` / `CloudDocs`.
- `~/Desktop` имеет `com.apple.icloud.desktop` и `FXICloudDriveDesktop=1`.
- `~/Developer` и `~/Developer/Projects` имеют только `com.apple.provenance`.
- У `/Users/a/Developer/Projects/CleanFlow` после копирования xattr iCloud не обнаружены.

## Запись

В канонической директории выполнены create / read / modify / delete временного файла. Результат: `write_test_ok`.

## Решение

Каноническая рабочая директория проекта:

```text
/Users/a/Developer/Projects/CleanFlow
```

В Cursor нужно открыть именно этот каталог. Desktop-копия сохранена как исходный снимок Stage 0 и больше не является рабочей директорией.
