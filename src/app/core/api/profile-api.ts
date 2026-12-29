import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { today } from '../../shared/dates';
import { calculateTargets } from '../domain/nutrition-targets';
import { LocalError, requireRange } from '../store/local-error';
import { LocalStore } from '../store/local-store';
import { ProfileRecord } from '../store/records';
import { NutritionTargets, SaveProfileRequest, UserProfile } from './models';

@Service()
export class ProfileApi {
  private readonly store = inject(LocalStore);

  /** Fails with a 404 while the profile has not been filled in yet, which reads as "not set up". */
  get(): Observable<UserProfile> {
    return this.store.run(() => {
      const profile = this.store.live('profile', 'profile');
      // Silent: on a new install this is the normal answer, not something that went wrong.
      if (!profile) throw new LocalError(404, 'Még nincs kitöltve a profil.', true);

      return toProfile(profile);
    });
  }

  save(request: SaveProfileRequest): Observable<UserProfile> {
    return this.store.run(async () => {
      requireRange('Magasság', request.heightCm, 50, 260);
      requireRange('Testsúly', request.weightKg, 20, 400);
      requireRange('Testzsír', request.bodyFatPercent, 1, 70);
      requireRange('BMR', request.bmrOverride, 500, 5000);
      requireRange('Fehérjecél', request.targetProteinG, 0, 1000);
      requireRange('Szénhidrátcél', request.targetCarbsG, 0, 2000);
      requireRange('Zsírcél', request.targetFatG, 0, 1000);

      const profile: ProfileRecord = {
        ...request,
        displayName: request.displayName?.trim() || null,
        key: 'profile',
        modified: this.store.now(),
      };

      await this.store.commit({ profile: [profile] });
      return toProfile(profile);
    });
  }

  /** Targets for values that are not saved yet, so the form can show them while being edited. */
  preview(request: SaveProfileRequest): Observable<NutritionTargets> {
    return this.store.run(() => calculateTargets(request, undefined, today()));
  }
}

function toProfile(record: ProfileRecord): UserProfile {
  return {
    id: 1,
    displayName: record.displayName,
    sex: record.sex,
    birthDate: record.birthDate,
    heightCm: record.heightCm,
    weightKg: record.weightKg,
    bodyFatPercent: record.bodyFatPercent,
    bmrOverride: record.bmrOverride,
    targetProteinG: record.targetProteinG,
    targetCarbsG: record.targetCarbsG,
    targetFatG: record.targetFatG,
    targets: calculateTargets(record, undefined, today()),
  };
}
