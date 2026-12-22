<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ClassSession extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'session_code',
        'place_id',
        'name',
        'category',
        'duration_minutes',
        'frequency',
        'schedule_label',
        'self_checkin_allowed',
        'status',
        'groups_meta',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'duration_minutes' => 'integer',
            'self_checkin_allowed' => 'boolean',
            'groups_meta' => 'array',
        ];
    }

    public function place(): BelongsTo
    {
        return $this->belongsTo(Place::class);
    }

    public function scheduleRules(): HasMany
    {
        return $this->hasMany(ScheduleRule::class);
    }

    public function occurrences(): HasMany
    {
        return $this->hasMany(SessionOccurrence::class);
    }

    public function participants(): HasMany
    {
        return $this->hasMany(SessionParticipant::class);
    }

    public function runsAtPlace(Place $place): bool
    {
        if ((int) $this->place_id === (int) $place->id) {
            return true;
        }

        foreach ($this->groups_meta ?? [] as $group) {
            $groupPlaceId = $group['place_id'] ?? null;
            $groupPlaceName = trim((string) ($group['place_name'] ?? ''));

            if ($groupPlaceId !== null && (int) $groupPlaceId === (int) $place->id) {
                return true;
            }
            if ($groupPlaceName !== '' && strcasecmp($groupPlaceName, $place->name) === 0) {
                return true;
            }
        }

        return false;
    }

    public static function findForPlaceAndName(Place $place, string $sessionName): ?self
    {
        $candidates = static::where('name', $sessionName)->get();
        if ($candidates->isEmpty()) {
            return null;
        }

        return $candidates->first(fn (self $s) => (int) $s->place_id === (int) $place->id)
            ?? $candidates->first(fn (self $s) => $s->runsAtPlace($place));
    }

    public static function firstForPlace(Place $place): ?self
    {
        return static::where('place_id', $place->id)->first()
            ?? static::all()->first(fn (self $s) => $s->runsAtPlace($place));
    }
}
