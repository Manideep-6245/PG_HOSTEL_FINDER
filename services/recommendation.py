from models import PGListing


def get_recommendations(user):
    """
    Recommend PGs to a logged-in user based on:
    1. Their city preference
    2. Budget range
    3. Gender filter
    4. Safety score (primary sort)
    5. Amenity match score (secondary sort)
    """
    query = PGListing.query.filter_by(is_active=True)

    # Filter by gender
    if user.gender == 'female':
        query = query.filter(
            (PGListing.gender == 'girls') | (PGListing.gender == 'unisex')
        )
    elif user.gender == 'male':
        query = query.filter(
            (PGListing.gender == 'boys') | (PGListing.gender == 'unisex')
        )

    # Filter by city
    if user.city:
        query = query.filter(PGListing.city.ilike(f'%{user.city}%'))

    pgs = query.all()

    # Budget filter (if set)
    if user.budget:
        budget = user.budget
        pgs = [
            pg for pg in pgs
            if (pg.rent_single and pg.rent_single <= budget) or
               (pg.rent_double and pg.rent_double <= budget) or
               (pg.rent_triple and pg.rent_triple <= budget)
        ]

    # Score each PG for amenity richness
    def score_pg(pg):
        amenity_score = len(pg.amenities) * 2
        return pg.safety_score + amenity_score

    pgs.sort(key=score_pg, reverse=True)
    return pgs[:8]  # Return top 8 recommendations
